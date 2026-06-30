import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";

export type RunnerKind = "kloo" | "generic-cli" | "manual";
export type RunnerMode = "headless" | "tmux" | "manual";

export interface RunnerProfile {
  readonly id: string;
  readonly displayName?: string;
  readonly kind: RunnerKind;
  readonly command?: string;
  readonly mode?: RunnerMode;
  readonly env?: Readonly<Record<string, string>>;
}

export type RunnerSettingValue =
  | string
  | number
  | boolean
  | null
  | readonly RunnerSettingValue[]
  | { readonly [key: string]: RunnerSettingValue };

export type RunnerSettings = Readonly<Record<string, RunnerSettingValue>>;

export interface RunnerCommandTemplateValues {
  readonly workspace: string;
  readonly prompt: string;
  readonly promptFile: string;
  readonly modelAlias: string;
  readonly gateId: string;
  readonly attemptNumber: string;
}

export interface RunnerExecutionRequest {
  readonly runner: RunnerProfile;
  readonly workspaceDir: string;
  readonly taskPrompt?: string;
  readonly promptFilePath?: string;
  readonly modelAlias?: string;
  readonly gateId?: string;
  readonly attemptNumber?: number;
  readonly settings?: RunnerSettings;
  readonly env?: Readonly<Record<string, string | undefined>>;
  readonly timeoutMs?: number;
  readonly maxLogBytes?: number;
}

export type RunnerExecutionMode = "process" | "tmux-launch";

export interface RunnerBuiltCommand {
  readonly executionMode: RunnerExecutionMode;
  readonly executable: string;
  readonly args: readonly string[];
  readonly cwd: string;
  readonly env: Readonly<Record<string, string>>;
  readonly displayCommand: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface RunnerExecutionResult {
  readonly executionMode: RunnerExecutionMode;
  readonly command: string;
  readonly argv: readonly string[];
  readonly cwd: string;
  readonly exitCode: number | null;
  readonly signal: NodeJS.Signals | null;
  readonly timedOut: boolean;
  readonly durationMs: number;
  readonly stdoutExcerpt: string;
  readonly stderrExcerpt: string;
  readonly logExcerpt: string;
  readonly error?: string;
  readonly metadata?: Readonly<Record<string, unknown>>;
}

export interface RunnerAdapter {
  readonly kind: RunnerKind;
  buildCommand(request: RunnerExecutionRequest): RunnerBuiltCommand;
  execute(request: RunnerExecutionRequest): Promise<RunnerExecutionResult>;
}

const DEFAULT_MAX_LOG_BYTES = 4096;

const ensureString = (value: unknown, fieldName: string): string => {
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`${fieldName} must be a non-empty string`);
  }

  return value;
};

const stringSetting = (settings: RunnerSettings | undefined, key: string): string | undefined => {
  const value = settings?.[key];
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== "string" || value.trim().length === 0) {
    throw new Error(`Runner setting '${key}' must be a non-empty string`);
  }

  return value;
};

const numberSetting = (settings: RunnerSettings | undefined, key: string): number | undefined => {
  const value = settings?.[key];
  if (value === undefined || value === null) {
    return undefined;
  }
  if (typeof value !== "number" || !Number.isFinite(value)) {
    throw new Error(`Runner setting '${key}' must be a finite number`);
  }

  return value;
};

const stringArraySetting = (settings: RunnerSettings | undefined, keys: readonly string[]): string[] => {
  for (const key of keys) {
    const value = settings?.[key];
    if (value === undefined || value === null) {
      continue;
    }
    if (!Array.isArray(value) || !value.every((entry) => typeof entry === "string")) {
      throw new Error(`Runner setting '${key}' must be an array of strings`);
    }

    return [...value];
  }

  return [];
};

const templateValuesFor = (request: RunnerExecutionRequest): RunnerCommandTemplateValues => {
  return {
    workspace: path.resolve(request.workspaceDir),
    prompt: request.taskPrompt ?? "",
    promptFile: request.promptFilePath ? path.resolve(request.promptFilePath) : "",
    modelAlias: request.modelAlias ?? "",
    gateId: request.gateId ?? "",
    attemptNumber: request.attemptNumber === undefined ? "" : String(request.attemptNumber)
  };
};

export const renderRunnerTemplate = (input: string, values: RunnerCommandTemplateValues): string => {
  return input.replaceAll(/{{\s*(workspace|prompt|promptFile|modelAlias|gateId|attemptNumber)\s*}}/g, (_match, key) => {
    return values[key as keyof RunnerCommandTemplateValues];
  });
};

const renderArgs = (args: readonly string[], request: RunnerExecutionRequest): string[] => {
  const values = templateValuesFor(request);
  return args.map((arg) => renderRunnerTemplate(arg, values));
};

const renderedStringSetting = (
  settings: RunnerSettings | undefined,
  key: string,
  request: RunnerExecutionRequest
): string | undefined => {
  const value = stringSetting(settings, key);
  return value === undefined ? undefined : renderRunnerTemplate(value, templateValuesFor(request));
};

const buildRunnerEnv = (runner: RunnerProfile, requestEnv?: Readonly<Record<string, string | undefined>>): Record<string, string> => {
  const env: Record<string, string> = {
    PATH: process.env.PATH ?? "",
    HOME: process.env.HOME ?? "",
    TMPDIR: process.env.TMPDIR ?? os.tmpdir(),
    ...runner.env
  };

  for (const [key, value] of Object.entries(requestEnv ?? {})) {
    if (value !== undefined) {
      env[key] = value;
    }
  }

  return env;
};

const quoteForDisplay = (value: string): string => {
  if (/^[A-Za-z0-9_./:=@%+-]+$/.test(value)) {
    return value;
  }

  return `'${value.replaceAll("'", "'\\''")}'`;
};

const displayCommand = (executable: string, args: readonly string[]): string => {
  return [executable, ...args].map(quoteForDisplay).join(" ");
};

const excerpt = (value: string, maxBytes: number): string => {
  const buffer = Buffer.from(value, "utf8");
  if (buffer.byteLength <= maxBytes) {
    return value;
  }

  return buffer.subarray(0, maxBytes).toString("utf8");
};

const combinedLogExcerpt = (stdout: string, stderr: string, maxBytes: number): string => {
  const sections = [] as string[];
  if (stdout.length > 0) {
    sections.push(`stdout:\n${stdout}`);
  }
  if (stderr.length > 0) {
    sections.push(`stderr:\n${stderr}`);
  }

  return excerpt(sections.join("\n"), maxBytes);
};

const executeBuiltCommand = (built: RunnerBuiltCommand, timeoutMs: number | undefined, maxLogBytes: number): Promise<RunnerExecutionResult> => {
  if (built.executionMode === "tmux-launch") {
    const startedAt = Date.now();
    return Promise.resolve({
      executionMode: built.executionMode,
      command: built.displayCommand,
      argv: [built.executable, ...built.args],
      cwd: built.cwd,
      exitCode: null,
      signal: null,
      timedOut: false,
      durationMs: Date.now() - startedAt,
      stdoutExcerpt: "",
      stderrExcerpt: "",
      logExcerpt: "tmux launch command prepared",
      metadata: built.metadata
    });
  }

  return new Promise((resolve) => {
    const startedAt = Date.now();
    const child = spawn(built.executable, [...built.args], {
      cwd: built.cwd,
      env: built.env,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"]
    });
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let timedOut = false;
    let settled = false;
    let errorMessage: string | undefined;
    let killTimer: NodeJS.Timeout | undefined;

    const timeout =
      timeoutMs !== undefined
        ? setTimeout(() => {
            timedOut = true;
            child.kill("SIGTERM");
            killTimer = setTimeout(() => {
              if (!settled) {
                child.kill("SIGKILL");
              }
            }, 250);
          }, timeoutMs)
        : undefined;

    child.stdout.on("data", (chunk: Buffer) => {
      stdoutChunks.push(chunk);
    });
    child.stderr.on("data", (chunk: Buffer) => {
      stderrChunks.push(chunk);
    });
    child.on("error", (error) => {
      errorMessage = error.message;
    });
    child.on("close", (exitCode, signal) => {
      if (settled) {
        return;
      }
      settled = true;
      if (timeout !== undefined) {
        clearTimeout(timeout);
      }
      if (killTimer !== undefined) {
        clearTimeout(killTimer);
      }

      const stdout = excerpt(Buffer.concat(stdoutChunks).toString("utf8"), maxLogBytes);
      const stderr = excerpt(Buffer.concat(stderrChunks).toString("utf8"), maxLogBytes);
      resolve({
        executionMode: built.executionMode,
        command: built.displayCommand,
        argv: [built.executable, ...built.args],
        cwd: built.cwd,
        exitCode,
        signal,
        timedOut,
        durationMs: Date.now() - startedAt,
        stdoutExcerpt: stdout,
        stderrExcerpt: stderr,
        logExcerpt: combinedLogExcerpt(stdout, stderr, maxLogBytes),
        error: errorMessage,
        metadata: built.metadata
      });
    });
  });
};

class GenericCliRunnerAdapter implements RunnerAdapter {
  readonly kind = "generic-cli" as const;

  buildCommand(request: RunnerExecutionRequest): RunnerBuiltCommand {
    const executable = renderRunnerTemplate(ensureString(request.runner.command, "Generic CLI runner command"), templateValuesFor(request));
    const args = renderArgs(stringArraySetting(request.settings, ["args", "commandArgs", "argv"]), request);
    const cwd = path.resolve(request.workspaceDir);

    return {
      executionMode: "process",
      executable,
      args,
      cwd,
      env: buildRunnerEnv(request.runner, request.env),
      displayCommand: displayCommand(executable, args)
    };
  }

  execute(request: RunnerExecutionRequest): Promise<RunnerExecutionResult> {
    const built = this.buildCommand(request);
    return executeBuiltCommand(built, request.timeoutMs, request.maxLogBytes ?? DEFAULT_MAX_LOG_BYTES);
  }
}

const klooContextSetting = (settings: RunnerSettings | undefined): number | undefined => {
  return numberSetting(settings, "ctx") ?? numberSetting(settings, "contextWindow");
};

const buildKlooHeadlessArgs = (request: RunnerExecutionRequest): string[] => {
  const settings = request.settings;
  const args = stringArraySetting(settings, ["baseArgs", "args"]);
  const modelAlias = request.modelAlias ?? renderedStringSetting(settings, "modelAlias", request);
  const contextWindow = klooContextSetting(settings);
  const temperature = numberSetting(settings, "temperature");
  const effort = renderedStringSetting(settings, "effort", request);
  const maxSteps = numberSetting(settings, "maxSteps");

  if (modelAlias !== undefined && modelAlias.length > 0) {
    args.push("--model", modelAlias);
  }

  args.push("--workspace", path.resolve(request.workspaceDir));

  if (request.promptFilePath !== undefined) {
    args.push("--prompt-file", path.resolve(request.promptFilePath));
  } else if (request.taskPrompt !== undefined) {
    args.push("--prompt", request.taskPrompt);
  }

  if (contextWindow !== undefined) {
    args.push("--ctx", String(contextWindow));
  }
  if (temperature !== undefined) {
    args.push("--temperature", String(temperature));
  }
  if (effort !== undefined) {
    args.push("--effort", effort);
  }
  if (maxSteps !== undefined) {
    args.push("--max-steps", String(maxSteps));
  }

  args.push(...stringArraySetting(settings, ["extraArgs"]));

  return renderArgs(args, request);
};

const safeTmuxSessionName = (input: string): string => {
  const normalized = input.replaceAll(/[^A-Za-z0-9_.:-]/g, "-").slice(0, 120);
  return normalized.length > 0 ? normalized : "agent-test-runner";
};

class KlooRunnerAdapter implements RunnerAdapter {
  readonly kind = "kloo" as const;

  buildCommand(request: RunnerExecutionRequest): RunnerBuiltCommand {
    const mode = request.runner.mode ?? "headless";
    const executable = renderRunnerTemplate(ensureString(request.runner.command, "Kloo runner command"), templateValuesFor(request));
    const headlessArgs = buildKlooHeadlessArgs(request);
    const cwd = path.resolve(request.workspaceDir);
    const env = buildRunnerEnv(request.runner, request.env);
    const innerDisplayCommand = displayCommand(executable, headlessArgs);

    if (mode === "tmux") {
      const tmuxCommand = renderedStringSetting(request.settings, "tmuxCommand", request) ?? "tmux";
      const sessionName = safeTmuxSessionName(
        renderedStringSetting(request.settings, "tmuxSessionName", request) ??
          `agent-test-${request.gateId ?? "gate"}-attempt-${request.attemptNumber ?? 1}`
      );
      const args = ["new-session", "-d", "-s", sessionName, "-c", cwd, innerDisplayCommand];

      return {
        executionMode: "tmux-launch",
        executable: tmuxCommand,
        args,
        cwd,
        env,
        displayCommand: displayCommand(tmuxCommand, args),
        metadata: {
          tmuxCapable: true,
          tmuxSessionName: sessionName,
          innerCommand: {
            executable,
            args: headlessArgs,
            displayCommand: innerDisplayCommand
          }
        }
      };
    }

    if (mode !== "headless") {
      throw new Error(`Kloo runner mode '${mode}' is not executable by this adapter`);
    }

    return {
      executionMode: "process",
      executable,
      args: headlessArgs,
      cwd,
      env,
      displayCommand: innerDisplayCommand,
      metadata: {
        tmuxCapable: false
      }
    };
  }

  execute(request: RunnerExecutionRequest): Promise<RunnerExecutionResult> {
    const built = this.buildCommand(request);
    return executeBuiltCommand(built, request.timeoutMs, request.maxLogBytes ?? DEFAULT_MAX_LOG_BYTES);
  }
}

export const createRunnerAdapter = (runner: RunnerProfile): RunnerAdapter => {
  if (runner.kind === "generic-cli") {
    return new GenericCliRunnerAdapter();
  }
  if (runner.kind === "kloo") {
    return new KlooRunnerAdapter();
  }
  if (runner.kind === "manual") {
    throw new Error("Manual runners cannot be executed by runner adapters");
  }

  throw new Error(`Unsupported runner kind: ${(runner as RunnerProfile).kind}`);
};
