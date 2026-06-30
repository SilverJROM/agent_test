import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import {
  type AgentTestRepositories,
  type AttemptStatus,
  type ModelProfile,
  type Run,
  type RunAttempt,
  type Runner,
  type RunStatus
} from "@agent-test/core";
import {
  cleanupGateWorkspace,
  createGateWorkspace,
  finalizeGateWorkspaceAttempt,
  loadGateManifests,
  snapshotWorkspace,
  type GateManifest,
  type GateVerifierAttemptResult
} from "@agent-test/gates";
import {
  createRunnerAdapter,
  type RunnerExecutionResult,
  type RunnerSettings
} from "@agent-test/runner";

export interface ExecuteRunRequest {
  readonly runId?: string;
  readonly modelId: string;
  readonly gateId: string;
  readonly settings?: Readonly<Record<string, unknown>>;
}

export interface RunExecutionOptions {
  readonly repositories: AgentTestRepositories;
  readonly gateFixtureRoot?: string;
  readonly workspaceRoot?: string;
  readonly artifactRoot?: string;
  readonly defaultRunnerTimeoutMs?: number;
  readonly maxLogBytes?: number;
}

export interface RunExecutionResponse {
  readonly run: Run;
  readonly attempts: readonly RunAttempt[];
}

interface NormalizedRunSettings {
  readonly maxAttempts?: number;
  readonly keepWorkspace: boolean;
  readonly runnerTimeoutMs?: number;
  readonly maxLogBytes?: number;
  readonly runnerSettings: RunnerSettings;
}

const defaultGateFixtureRoot = (): string => {
  const candidates = [
    path.resolve(__dirname, "../../../packages/gates/fixtures"),
    path.resolve(process.cwd(), "packages/gates/fixtures"),
    path.resolve(__dirname, "../../gates/fixtures")
  ];
  const found = candidates.find((candidate) => fs.existsSync(candidate) && fs.statSync(candidate).isDirectory());
  if (!found) {
    throw new Error(`No gate fixture root found. Looked for: ${candidates.join(", ")}`);
  }
  return found;
};

export const executeRun = async (request: ExecuteRunRequest, options: RunExecutionOptions): Promise<RunExecutionResponse> => {
  const repositories = options.repositories;
  const model = await requireRecord(repositories.models.get(request.modelId), `Model not found: ${request.modelId}`);
  const runner = await requireRecord(repositories.runners.get(model.runnerId), `Runner not found: ${model.runnerId}`);
  await requireRecord(repositories.gates.get(request.gateId), `Gate not found: ${request.gateId}`);

  if (!model.active) {
    throw new Error(`Model is inactive: ${model.id}`);
  }
  if (!runner.active) {
    throw new Error(`Runner is inactive: ${runner.id}`);
  }

  const gateFixtureRoot = path.resolve(options.gateFixtureRoot ?? defaultGateFixtureRoot());
  const manifest = loadGateManifests({ rootDir: gateFixtureRoot }).find((entry) => entry.id === request.gateId);
  if (!manifest) {
    throw new Error(`Gate manifest not found: ${request.gateId}`);
  }

  const settings = normalizeRunSettings(request.settings);
  const runId = request.runId ?? `run-${crypto.randomUUID()}`;
  const artifactRoot = path.resolve(options.artifactRoot ?? path.join(process.cwd(), "results", "runs"));
  const workspaceRoot = path.resolve(options.workspaceRoot ?? path.join(process.cwd(), "workspaces", "runs"));
  const runArtifactPath = path.join(artifactRoot, runId);
  const startedAt = new Date();

  fs.mkdirSync(runArtifactPath, { recursive: true });

  let run = await repositories.runs.create({
    id: runId,
    modelId: model.id,
    runnerId: runner.id,
    gateId: manifest.id,
    status: "queued",
    settings: request.settings ?? {},
    artifactPath: runArtifactPath
  });
  run = await repositories.runs.update(run.id, {
    status: "running",
    startedAt: startedAt.toISOString(),
    artifactPath: runArtifactPath
  });

  const maxAttempts = Math.min(settings.maxAttempts ?? manifest.maxAttempts, manifest.maxAttempts);
  let finalStatus: RunStatus = "failed";
  let runError: string | undefined;

  for (let attemptNumber = 1; attemptNumber <= maxAttempts; attemptNumber += 1) {
    const attemptResult = await executeAttempt({
      repositories,
      run,
      model,
      runner,
      manifest,
      gateFixtureRoot,
      workspaceRoot,
      runArtifactPath,
      attemptNumber,
      settings,
      defaultRunnerTimeoutMs: options.defaultRunnerTimeoutMs,
      defaultMaxLogBytes: options.maxLogBytes
    });

    if (attemptResult.status === "passed") {
      finalStatus = "passed";
      break;
    }
    if (attemptResult.status === "error") {
      runError = attemptResult.error;
    }
  }

  const completedAt = new Date();
  run = await repositories.runs.update(run.id, {
    status: finalStatus,
    completedAt: completedAt.toISOString(),
    durationMs: completedAt.getTime() - startedAt.getTime(),
    error: runError,
    artifactPath: runArtifactPath
  });

  return {
    run,
    attempts: await repositories.attempts.listByRun(run.id)
  };
};

interface ExecuteAttemptOptions {
  readonly repositories: AgentTestRepositories;
  readonly run: Run;
  readonly model: ModelProfile;
  readonly runner: Runner;
  readonly manifest: GateManifest;
  readonly gateFixtureRoot: string;
  readonly workspaceRoot: string;
  readonly runArtifactPath: string;
  readonly attemptNumber: number;
  readonly settings: NormalizedRunSettings;
  readonly defaultRunnerTimeoutMs?: number;
  readonly defaultMaxLogBytes?: number;
}

interface AttemptOutcome {
  readonly status: AttemptStatus;
  readonly error?: string;
}

const executeAttempt = async (options: ExecuteAttemptOptions): Promise<AttemptOutcome> => {
  const startedAt = new Date();
  const attemptId = `${options.run.id}:attempt:${options.attemptNumber}`;
  const attemptArtifactPath = path.join(options.runArtifactPath, `attempt-${options.attemptNumber}`);
  const sourceDir = path.join(options.gateFixtureRoot, options.manifest.id);
  const workspaceId = `${options.run.id}-attempt-${options.attemptNumber}`;
  const maxLogBytes = options.settings.maxLogBytes ?? options.defaultMaxLogBytes ?? 4096;
  const task = options.manifest.tasks[Math.min(options.attemptNumber - 1, options.manifest.tasks.length - 1)];

  if (!task) {
    throw new Error(`Gate manifest has no tasks: ${options.manifest.id}`);
  }

  fs.mkdirSync(attemptArtifactPath, { recursive: true });
  const promptFilePath = path.join(attemptArtifactPath, "prompt.md");
  fs.writeFileSync(promptFilePath, `${task.prompt}\n`, "utf8");

  let attempt = await options.repositories.attempts.create({
    id: attemptId,
    runId: options.run.id,
    attemptNumber: options.attemptNumber,
    status: "running",
    artifactPath: attemptArtifactPath,
    startedAt: startedAt.toISOString()
  });

  let workspaceDir: string | undefined;
  let runnerResult: RunnerExecutionResult | undefined;
  let verifierResult: GateVerifierAttemptResult | undefined;

  try {
    const workspace = createGateWorkspace({
      sourceDir,
      workspaceRoot: options.workspaceRoot,
      workspaceId
    });
    workspaceDir = workspace.workspaceDir;
    const activeWorkspaceDir = workspace.workspaceDir;
    const baseline = snapshotWorkspace(activeWorkspaceDir);
    const adapter = createRunnerAdapter(options.runner);

    runnerResult = await adapter.execute({
      runner: options.runner,
      workspaceDir: activeWorkspaceDir,
      taskPrompt: task.prompt,
      promptFilePath,
      modelAlias: options.model.modelAlias,
      gateId: options.manifest.id,
      attemptNumber: options.attemptNumber,
      settings: options.settings.runnerSettings,
      timeoutMs: options.settings.runnerTimeoutMs ?? options.defaultRunnerTimeoutMs,
      maxLogBytes
    });

    verifierResult = await finalizeGateWorkspaceAttempt({
      manifest: options.manifest,
      workspaceDir: activeWorkspaceDir,
      baseline,
      keepWorkspace: options.settings.keepWorkspace,
      maxLogBytes
    });
    if (!options.settings.keepWorkspace && fs.existsSync(activeWorkspaceDir)) {
      cleanupGateWorkspace(activeWorkspaceDir);
    }

    const runnerPassed =
      runnerResult.exitCode === 0 && !runnerResult.timedOut && runnerResult.error === undefined;
    const passed = runnerPassed && verifierResult.passed;
    const completedAt = new Date();

    attempt = await options.repositories.attempts.update(attempt.id, {
      status: passed ? "passed" : "failed",
      command: runnerResult.command,
      exitCode: runnerResult.exitCode ?? undefined,
      verifierResult: summarizeVerifier(verifierResult),
      durationMs: completedAt.getTime() - startedAt.getTime(),
      changedFiles: verifierResult.changedFiles,
      protectedEdits: verifierResult.protectedEdits,
      outsideAllowedEdits: verifierResult.outsideAllowedEdits,
      logExcerpt: runnerResult.logExcerpt,
      error: passed ? undefined : summarizeAttemptFailure(runnerResult, verifierResult),
      artifactPath: attemptArtifactPath,
      completedAt: completedAt.toISOString()
    });

    return { status: attempt.status, error: attempt.error };
  } catch (error) {
    if (workspaceDir && !options.settings.keepWorkspace && fs.existsSync(workspaceDir)) {
      cleanupGateWorkspace(workspaceDir);
    }
    const completedAt = new Date();
    const errorMessage = error instanceof Error ? error.message : String(error);
    attempt = await options.repositories.attempts.update(attempt.id, {
      status: "error",
      command: runnerResult?.command,
      exitCode: runnerResult?.exitCode ?? undefined,
      verifierResult: verifierResult ? summarizeVerifier(verifierResult) : undefined,
      durationMs: completedAt.getTime() - startedAt.getTime(),
      changedFiles: verifierResult?.changedFiles ?? [],
      protectedEdits: verifierResult?.protectedEdits ?? [],
      outsideAllowedEdits: verifierResult?.outsideAllowedEdits ?? [],
      logExcerpt: runnerResult?.logExcerpt,
      error: errorMessage,
      artifactPath: attemptArtifactPath,
      completedAt: completedAt.toISOString()
    });

    return { status: attempt.status, error: errorMessage };
  }
};

const normalizeRunSettings = (settings: Readonly<Record<string, unknown>> | undefined): NormalizedRunSettings => {
  const input = settings ?? {};
  const maxAttempts = optionalPositiveInt(input.maxAttempts, "settings.maxAttempts");
  const runnerTimeoutMs = optionalPositiveInt(input.runnerTimeoutMs, "settings.runnerTimeoutMs");
  const maxLogBytes = optionalPositiveInt(input.maxLogBytes, "settings.maxLogBytes");
  const keepWorkspace = input.keepWorkspace === true;
  const runnerSettingsValue = input.runnerSettings;

  return {
    maxAttempts,
    keepWorkspace,
    runnerTimeoutMs,
    maxLogBytes,
    runnerSettings: isRunnerSettings(runnerSettingsValue) ? runnerSettingsValue : {}
  };
};

const optionalPositiveInt = (value: unknown, field: string): number | undefined => {
  if (value === undefined) {
    return undefined;
  }
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    throw new Error(`${field} must be a positive integer`);
  }
  return value;
};

const isRunnerSettings = (value: unknown): value is RunnerSettings => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const requireRecord = async <T>(value: Promise<T | undefined>, message: string): Promise<T> => {
  const resolved = await value;
  if (!resolved) {
    throw new Error(message);
  }
  return resolved;
};

const summarizeVerifier = (result: GateVerifierAttemptResult): string => {
  return JSON.stringify({
    passed: result.passed,
    failureReasons: result.failureReasons,
    commands: result.verifier.commands.map((command) => ({
      command: command.command,
      args: command.args,
      exitCode: command.exitCode,
      signal: command.signal,
      timedOut: command.timedOut,
      errorMessage: command.errorMessage
    }))
  });
};

const summarizeAttemptFailure = (
  runnerResult: RunnerExecutionResult,
  verifierResult: GateVerifierAttemptResult
): string | undefined => {
  const reasons = [] as string[];
  if (runnerResult.exitCode !== 0) {
    reasons.push(`runner-exit-${runnerResult.exitCode ?? "unknown"}`);
  }
  if (runnerResult.timedOut) {
    reasons.push("runner-timeout");
  }
  if (runnerResult.error) {
    reasons.push(`runner-error: ${runnerResult.error}`);
  }
  reasons.push(...verifierResult.failureReasons);
  return reasons.length > 0 ? reasons.join("; ") : undefined;
};
