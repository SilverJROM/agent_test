import fs from "node:fs";
import crypto from "node:crypto";
import { spawn } from "node:child_process";
import os from "node:os";
import path from "node:path";

const isObject = (value: unknown): value is Record<string, unknown> => {
  return typeof value === "object" && value !== null && !Array.isArray(value);
};

const isString = (value: unknown): value is string => {
  return typeof value === "string" && value.trim().length > 0;
};

const hasNonEmptyStringArray = (value: unknown, fieldLabel: string): string[] => {
  if (!Array.isArray(value)) {
    throw new Error(`Manifest field '${fieldLabel}' must be an array`);
  }
  if (!value.every(isString)) {
    throw new Error(`Manifest field '${fieldLabel}' must be an array of non-empty strings`);
  }
  return value.map((item) => item.trim());
};

const hasPositiveInt = (value: unknown, fieldLabel: string): number => {
  if (value === undefined) {
    throw new Error(`Manifest field '${fieldLabel}' must be a positive integer`);
  }
  if (typeof value !== "number" || !Number.isInteger(value) || value < 1) {
    throw new Error(`Manifest field '${fieldLabel}' must be a positive integer`);
  }
  return value;
};

export const assertSafeRelativePath = (inputPath: string, fieldLabel = "path"): string => {
  if (!isString(inputPath)) {
    throw new Error(`${fieldLabel} must be a non-empty relative path`);
  }

  const trimmed = inputPath.trim();
  if (path.isAbsolute(trimmed)) {
    throw new Error(`${fieldLabel} must be relative and must not be absolute: ${trimmed}`);
  }

  const normalized = path.normalize(trimmed).replaceAll(path.sep, "/");
  if (normalized === "." || normalized === ".." || normalized.startsWith("../")) {
    throw new Error(`${fieldLabel} must not contain traversal outside the workspace: ${trimmed}`);
  }

  return normalized;
};

const resolveInsideWorkspace = (workspaceDir: string, relativePath: string): string => {
  const safePath = assertSafeRelativePath(relativePath);
  const root = path.resolve(workspaceDir);
  const resolved = path.resolve(root, safePath);

  if (resolved !== root && !resolved.startsWith(`${root}${path.sep}`)) {
    throw new Error(`Path escapes workspace: ${relativePath}`);
  }

  return resolved;
};

const sortStrings = (values: Iterable<string>): string[] => {
  return Array.from(values).sort((a, b) => a.localeCompare(b));
};

const toRelativeWorkspacePath = (root: string, absolutePath: string): string => {
  return path.relative(root, absolutePath).split(path.sep).join("/");
};

const pathMatchesManifestPath = (changedPath: string, manifestPath: string): boolean => {
  return changedPath === manifestPath || changedPath.startsWith(`${manifestPath}/`);
};

export interface GateTaskManifest {
  readonly id: string;
  readonly prompt: string;
  readonly note?: string;
}

export interface GateVerifierCommand {
  readonly command: string;
  readonly args?: string[];
  readonly timeoutMs?: number;
}

export interface GateRunPolicy {
  readonly stopOnFailure: boolean;
}

export type GateCleanupBehavior = "never" | "on-success" | "always";

export interface GateManifest {
  readonly id: string;
  readonly name: string;
  readonly description: string;
  readonly difficulty: string;
  readonly tags: string[];
  readonly tasks: GateTaskManifest[];
  readonly allowedPaths: string[];
  readonly protectedPaths: string[];
  readonly verifierCommands: GateVerifierCommand[];
  readonly maxAttempts: number;
  readonly cleanupBehavior: GateCleanupBehavior;
  readonly defaultRunPolicy: GateRunPolicy;
}

export interface LoadGateManifestsOptions {
  rootDir?: string;
}

const resolveManifestRoot = (rootDir?: string): string => {
  const candidates = [] as string[];

  if (rootDir) {
    candidates.push(path.resolve(rootDir));
  }

  candidates.push(path.resolve(__dirname, "../fixtures"));
  candidates.push(path.resolve(process.cwd(), "packages/gates/fixtures"));
  candidates.push(path.resolve(__dirname, "../../packages/gates/fixtures"));

  for (const candidate of candidates) {
    if (fs.existsSync(candidate) && fs.statSync(candidate).isDirectory()) {
      return candidate;
    }
  }

  throw new Error(`No gate manifest directory found. Looked for: ${candidates.join(", ")}`);
};

const parseGateTask = (value: unknown, manifestPath: string, index: number): GateTaskManifest => {
  if (!isObject(value)) {
    throw new Error(`${manifestPath}: task at index ${index} must be an object`);
  }

  const id = value.id;
  const prompt = value.prompt;
  const note = value.note;

  if (!isString(id)) {
    throw new Error(`${manifestPath}: task at index ${index} missing non-empty id`);
  }
  if (!isString(prompt)) {
    throw new Error(`${manifestPath}: task ${id} missing non-empty prompt`);
  }

  if (note !== undefined && !isString(note)) {
    throw new Error(`${manifestPath}: task ${id} note must be a non-empty string if provided`);
  }

  const parsed: GateTaskManifest = {
    id: id.trim(),
    prompt: prompt.trim(),
    note: note?.trim()
  };

  return parsed;
};
const parseVerifier = (value: unknown, manifestPath: string, index: number): GateVerifierCommand => {
  if (!isObject(value)) {
    throw new Error(`${manifestPath}: verifier at index ${index} must be an object`);
  }

  const command = value.command;

  if (!isString(command)) {
    throw new Error(`${manifestPath}: verifier at index ${index} missing non-empty command`);
  }

  const args = value.args === undefined ? [] : hasNonEmptyStringArray(value.args, `${manifestPath}: verifier ${index}.args`);
  const timeoutMs = value.timeoutMs;
  if (timeoutMs !== undefined && (typeof timeoutMs !== "number" || !Number.isFinite(timeoutMs) || timeoutMs <= 0)) {
    throw new Error(`${manifestPath}: verifier ${index} timeoutMs must be a positive number if provided`);
  }

  return {
    command: command.trim(),
    args: args.length > 0 ? args : undefined,
    timeoutMs: timeoutMs !== undefined ? timeoutMs : undefined
  };
};

const parseGateManifest = (raw: string, manifestPath: string): GateManifest => {
  let parsed: unknown;

  try {
    parsed = JSON.parse(raw);
  } catch {
    throw new Error(`${manifestPath}: malformed JSON`);
  }

  if (!isObject(parsed)) {
    throw new Error(`${manifestPath}: manifest must be a JSON object`);
  }

  const id = parsed.id;
  const name = parsed.name;
  const description = parsed.description;
  const difficulty = parsed.difficulty;
  const tags = hasNonEmptyStringArray(parsed.tags, `${manifestPath}: tags`);
  const tasks = parsed.tasks;
  const allowedPaths = hasNonEmptyStringArray(parsed.allowedPaths, `${manifestPath}: allowedPaths`).map((entry) =>
    assertSafeRelativePath(entry, `${manifestPath}: allowedPaths`)
  );
  const protectedPaths = hasNonEmptyStringArray(parsed.protectedPaths, `${manifestPath}: protectedPaths`).map((entry) =>
    assertSafeRelativePath(entry, `${manifestPath}: protectedPaths`)
  );
  const verifierCommands = parsed.verifierCommands;
  const maxAttempts = hasPositiveInt(parsed.maxAttempts, `${manifestPath}: maxAttempts`);
  const cleanupBehavior = parsed.cleanupBehavior;
  const runPolicy = parsed.defaultRunPolicy;

  if (!isString(id)) {
    throw new Error(`${manifestPath}: missing non-empty id`);
  }
  if (!isString(name)) {
    throw new Error(`${manifestPath}: missing non-empty name`);
  }
  if (!isString(description)) {
    throw new Error(`${manifestPath}: missing non-empty description`);
  }
  if (!isString(difficulty)) {
    throw new Error(`${manifestPath}: missing non-empty difficulty`);
  }

  if (!Array.isArray(tasks) || tasks.length === 0) {
    throw new Error(`${manifestPath}: tasks must be a non-empty array`);
  }
  const parsedTasks = tasks.map((task, index) => parseGateTask(task, manifestPath, index));

  if (!Array.isArray(verifierCommands) || verifierCommands.length === 0) {
    throw new Error(`${manifestPath}: verifierCommands must be a non-empty array`);
  }
  const parsedVerifiers = verifierCommands.map((verifier, index) => parseVerifier(verifier, manifestPath, index));

  if (!isObject(runPolicy)) {
    throw new Error(`${manifestPath}: defaultRunPolicy must be an object`);
  }
  const stopOnFailure = runPolicy.stopOnFailure;
  if (typeof stopOnFailure !== "boolean") {
    throw new Error(`${manifestPath}: defaultRunPolicy.stopOnFailure must be a boolean`);
  }

  if (cleanupBehavior !== "never" && cleanupBehavior !== "on-success" && cleanupBehavior !== "always") {
    throw new Error(
      `${manifestPath}: cleanupBehavior must be one of: never, on-success, always`
    );
  }

  return {
    id: id.trim(),
    name: name.trim(),
    description: description.trim(),
    difficulty: difficulty.trim(),
    tags,
    tasks: parsedTasks,
    allowedPaths,
    protectedPaths,
    verifierCommands: parsedVerifiers,
    maxAttempts,
    cleanupBehavior,
    defaultRunPolicy: {
      stopOnFailure
    }
  };
};

export const loadGateManifests = (options: LoadGateManifestsOptions = {}): GateManifest[] => {
  const manifestRoot = resolveManifestRoot(options.rootDir);
  const entries = fs.readdirSync(manifestRoot, { withFileTypes: true });
  const manifests: GateManifest[] = [];
  const seen = new Set<string>();

  for (const entry of entries) {
    if (!entry.isDirectory()) {
      continue;
    }

    const manifestPath = path.join(manifestRoot, entry.name, "manifest.json");
    if (!fs.existsSync(manifestPath)) {
      throw new Error(`Missing manifest.json in gate folder: ${manifestPath}`);
    }

    const rawManifest = fs.readFileSync(manifestPath, "utf8");
    const manifest = parseGateManifest(rawManifest, manifestPath);

    if (seen.has(manifest.id)) {
      throw new Error(`Duplicate gate id '${manifest.id}' found in ${manifestPath}`);
    }

    seen.add(manifest.id);
    manifests.push(manifest);
  }

  return manifests;
};

export const loadBuiltInGateManifests = (rootDir?: string): GateManifest[] => {
  return loadGateManifests({ rootDir });
};

export type WorkspaceChangeStatus = "added" | "modified" | "deleted";

export interface WorkspaceFileSnapshotEntry {
  readonly path: string;
  readonly hash: string;
}

export type WorkspaceSnapshot = readonly WorkspaceFileSnapshotEntry[];

export interface WorkspaceChange {
  readonly path: string;
  readonly status: WorkspaceChangeStatus;
}

export interface WorkspaceChangeClassification {
  readonly changedFiles: string[];
  readonly allowedEdits: string[];
  readonly protectedEdits: string[];
  readonly outsideAllowedEdits: string[];
}

export interface CreateGateWorkspaceOptions {
  readonly sourceDir: string;
  readonly workspaceRoot: string;
  readonly workspaceId?: string;
}

export interface CreatedGateWorkspace {
  readonly workspaceDir: string;
}

export interface RunGateVerifierCommandsOptions {
  readonly verifierCommands: readonly GateVerifierCommand[];
  readonly workspaceDir: string;
  readonly stopOnFailure?: boolean;
  readonly env?: NodeJS.ProcessEnv;
  readonly maxLogBytes?: number;
}

export interface GateVerifierCommandResult {
  readonly command: string;
  readonly args: string[];
  readonly exitCode: number | null;
  readonly signal: NodeJS.Signals | null;
  readonly timedOut: boolean;
  readonly durationMs: number;
  readonly stdoutExcerpt: string;
  readonly stderrExcerpt: string;
  readonly errorMessage?: string;
}

export interface GateVerifierResult {
  readonly passed: boolean;
  readonly commands: readonly GateVerifierCommandResult[];
}

export interface FinalizeGateWorkspaceAttemptOptions {
  readonly manifest: GateManifest;
  readonly workspaceDir: string;
  readonly baseline: WorkspaceSnapshot;
  readonly keepWorkspace?: boolean;
  readonly env?: NodeJS.ProcessEnv;
  readonly maxLogBytes?: number;
}

export interface ExecuteGateVerifierAttemptOptions {
  readonly manifest: GateManifest;
  readonly sourceDir: string;
  readonly workspaceRoot: string;
  readonly workspaceId?: string;
  readonly keepWorkspace?: boolean;
  readonly env?: NodeJS.ProcessEnv;
  readonly maxLogBytes?: number;
}

export interface GateVerifierAttemptResult {
  readonly workspaceDir: string;
  readonly passed: boolean;
  readonly durationMs: number;
  readonly verifier: GateVerifierResult;
  readonly changes: readonly WorkspaceChange[];
  readonly changedFiles: string[];
  readonly protectedEdits: string[];
  readonly outsideAllowedEdits: string[];
  readonly failureReasons: string[];
  readonly cleanedUp: boolean;
}

const hashFile = (filePath: string): string => {
  const hash = crypto.createHash("sha256");
  hash.update(fs.readFileSync(filePath));
  return hash.digest("hex");
};

const collectSnapshotEntries = (root: string, current: string, entries: WorkspaceFileSnapshotEntry[]): void => {
  const directoryEntries = fs.readdirSync(current, { withFileTypes: true }).sort((left, right) =>
    left.name.localeCompare(right.name)
  );

  for (const entry of directoryEntries) {
    const absolutePath = path.join(current, entry.name);
    const relativePath = toRelativeWorkspacePath(root, absolutePath);

    if (entry.isDirectory()) {
      collectSnapshotEntries(root, absolutePath, entries);
      continue;
    }

    if (entry.isSymbolicLink()) {
      entries.push({
        path: relativePath,
        hash: `symlink:${fs.readlinkSync(absolutePath)}`
      });
      continue;
    }

    if (entry.isFile()) {
      entries.push({
        path: relativePath,
        hash: hashFile(absolutePath)
      });
    }
  }
};

export const snapshotWorkspace = (workspaceDir: string): WorkspaceSnapshot => {
  const root = path.resolve(workspaceDir);
  if (!fs.existsSync(root) || !fs.statSync(root).isDirectory()) {
    throw new Error(`Workspace directory does not exist: ${workspaceDir}`);
  }

  const entries: WorkspaceFileSnapshotEntry[] = [];
  collectSnapshotEntries(root, root, entries);
  return entries;
};

const snapshotToMap = (snapshot: WorkspaceSnapshot): Map<string, string> => {
  return new Map(snapshot.map((entry) => [entry.path, entry.hash]));
};

export const detectWorkspaceChanges = (before: WorkspaceSnapshot, after: WorkspaceSnapshot): WorkspaceChange[] => {
  const beforeMap = snapshotToMap(before);
  const afterMap = snapshotToMap(after);
  const allPaths = sortStrings(new Set([...beforeMap.keys(), ...afterMap.keys()]));
  const changes: WorkspaceChange[] = [];

  for (const filePath of allPaths) {
    const beforeHash = beforeMap.get(filePath);
    const afterHash = afterMap.get(filePath);

    if (beforeHash === undefined && afterHash !== undefined) {
      changes.push({ path: filePath, status: "added" });
      continue;
    }

    if (beforeHash !== undefined && afterHash === undefined) {
      changes.push({ path: filePath, status: "deleted" });
      continue;
    }

    if (beforeHash !== afterHash) {
      changes.push({ path: filePath, status: "modified" });
    }
  }

  return changes;
};

export const classifyWorkspaceChanges = (
  changes: readonly WorkspaceChange[],
  allowedPaths: readonly string[],
  protectedPaths: readonly string[]
): WorkspaceChangeClassification => {
  const normalizedAllowedPaths = allowedPaths.map((entry) => assertSafeRelativePath(entry, "allowedPaths"));
  const normalizedProtectedPaths = protectedPaths.map((entry) => assertSafeRelativePath(entry, "protectedPaths"));
  const changedFiles = changes.map((change) => assertSafeRelativePath(change.path, "changedFiles"));
  const protectedEdits = changedFiles.filter((changedPath) =>
    normalizedProtectedPaths.some((protectedPath) => pathMatchesManifestPath(changedPath, protectedPath))
  );
  const outsideAllowedEdits = changedFiles.filter(
    (changedPath) => !normalizedAllowedPaths.some((allowedPath) => pathMatchesManifestPath(changedPath, allowedPath))
  );

  return {
    changedFiles,
    allowedEdits: changedFiles.filter((changedPath) => !outsideAllowedEdits.includes(changedPath)),
    protectedEdits,
    outsideAllowedEdits
  };
};

export const createGateWorkspace = (options: CreateGateWorkspaceOptions): CreatedGateWorkspace => {
  const sourceDir = path.resolve(options.sourceDir);
  const workspaceRoot = path.resolve(options.workspaceRoot);
  const workspaceId = assertSafeRelativePath(
    options.workspaceId ?? `gate-workspace-${crypto.randomUUID()}`,
    "workspaceId"
  );
  const workspaceDir = resolveInsideWorkspace(workspaceRoot, workspaceId);

  if (!fs.existsSync(sourceDir) || !fs.statSync(sourceDir).isDirectory()) {
    throw new Error(`Source directory does not exist: ${options.sourceDir}`);
  }
  if (fs.existsSync(workspaceDir)) {
    throw new Error(`Workspace already exists: ${workspaceDir}`);
  }

  fs.mkdirSync(workspaceRoot, { recursive: true });
  fs.cpSync(sourceDir, workspaceDir, {
    recursive: true,
    errorOnExist: true,
    force: false,
    verbatimSymlinks: true
  });

  return { workspaceDir };
};

const buildVerifierEnv = (extraEnv?: NodeJS.ProcessEnv): NodeJS.ProcessEnv => {
  return {
    PATH: process.env.PATH ?? "",
    HOME: process.env.HOME ?? "",
    TMPDIR: process.env.TMPDIR ?? os.tmpdir(),
    ...extraEnv
  };
};

const excerpt = (value: string, maxBytes: number): string => {
  const buffer = Buffer.from(value, "utf8");
  if (buffer.byteLength <= maxBytes) {
    return value;
  }

  return buffer.subarray(0, maxBytes).toString("utf8");
};

const runSingleVerifierCommand = (
  verifierCommand: GateVerifierCommand,
  workspaceDir: string,
  env: NodeJS.ProcessEnv,
  maxLogBytes: number
): Promise<GateVerifierCommandResult> => {
  return new Promise((resolve) => {
    const startedAt = Date.now();
    const child = spawn(verifierCommand.command, verifierCommand.args ?? [], {
      cwd: workspaceDir,
      env,
      shell: false,
      stdio: ["ignore", "pipe", "pipe"]
    });
    const stdoutChunks: Buffer[] = [];
    const stderrChunks: Buffer[] = [];
    let timedOut = false;
    let settled = false;
    let errorMessage: string | undefined;

    const timeout =
      verifierCommand.timeoutMs !== undefined
        ? setTimeout(() => {
            timedOut = true;
            child.kill("SIGTERM");
          }, verifierCommand.timeoutMs)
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

      resolve({
        command: verifierCommand.command,
        args: verifierCommand.args ?? [],
        exitCode,
        signal,
        timedOut,
        durationMs: Date.now() - startedAt,
        stdoutExcerpt: excerpt(Buffer.concat(stdoutChunks).toString("utf8"), maxLogBytes),
        stderrExcerpt: excerpt(Buffer.concat(stderrChunks).toString("utf8"), maxLogBytes),
        errorMessage
      });
    });
  });
};

export const runGateVerifierCommands = async (
  options: RunGateVerifierCommandsOptions
): Promise<GateVerifierResult> => {
  const workspaceDir = path.resolve(options.workspaceDir);
  const env = buildVerifierEnv(options.env);
  const maxLogBytes = options.maxLogBytes ?? 4096;
  const stopOnFailure = options.stopOnFailure ?? true;
  const commandResults: GateVerifierCommandResult[] = [];

  for (const verifierCommand of options.verifierCommands) {
    const result = await runSingleVerifierCommand(verifierCommand, workspaceDir, env, maxLogBytes);
    commandResults.push(result);

    if (stopOnFailure && (result.exitCode !== 0 || result.timedOut || result.errorMessage !== undefined)) {
      break;
    }
  }

  return {
    passed: commandResults.every(
      (result) => result.exitCode === 0 && !result.timedOut && result.errorMessage === undefined
    ),
    commands: commandResults
  };
};

const shouldCleanupWorkspace = (
  cleanupBehavior: GateCleanupBehavior,
  passed: boolean,
  keepWorkspace?: boolean
): boolean => {
  if (keepWorkspace) {
    return false;
  }
  if (cleanupBehavior === "always") {
    return true;
  }
  if (cleanupBehavior === "on-success") {
    return passed;
  }
  return false;
};

export const cleanupGateWorkspace = (workspaceDir: string): void => {
  fs.rmSync(path.resolve(workspaceDir), { recursive: true, force: true });
};

export const finalizeGateWorkspaceAttempt = async (
  options: FinalizeGateWorkspaceAttemptOptions
): Promise<GateVerifierAttemptResult> => {
  const startedAt = Date.now();
  const verifier = await runGateVerifierCommands({
    verifierCommands: options.manifest.verifierCommands,
    workspaceDir: options.workspaceDir,
    stopOnFailure: options.manifest.defaultRunPolicy.stopOnFailure,
    env: options.env,
    maxLogBytes: options.maxLogBytes
  });
  const afterSnapshot = snapshotWorkspace(options.workspaceDir);
  const changes = detectWorkspaceChanges(options.baseline, afterSnapshot);
  const classification = classifyWorkspaceChanges(
    changes,
    options.manifest.allowedPaths,
    options.manifest.protectedPaths
  );
  const failureReasons = [
    ...(!verifier.passed ? ["verifier-failed"] : []),
    ...(classification.protectedEdits.length > 0 ? ["protected-path-edited"] : []),
    ...(classification.outsideAllowedEdits.length > 0 ? ["outside-allowed-path-edited"] : [])
  ];
  const passed = failureReasons.length === 0;
  const cleanedUp = shouldCleanupWorkspace(options.manifest.cleanupBehavior, passed, options.keepWorkspace);

  if (cleanedUp) {
    cleanupGateWorkspace(options.workspaceDir);
  }

  return {
    workspaceDir: options.workspaceDir,
    passed,
    durationMs: Date.now() - startedAt,
    verifier,
    changes,
    changedFiles: classification.changedFiles,
    protectedEdits: classification.protectedEdits,
    outsideAllowedEdits: classification.outsideAllowedEdits,
    failureReasons,
    cleanedUp
  };
};

export const executeGateVerifierAttempt = async (
  options: ExecuteGateVerifierAttemptOptions
): Promise<GateVerifierAttemptResult> => {
  const { workspaceDir } = createGateWorkspace({
    sourceDir: options.sourceDir,
    workspaceRoot: options.workspaceRoot,
    workspaceId: options.workspaceId
  });
  const baseline = snapshotWorkspace(workspaceDir);

  return finalizeGateWorkspaceAttempt({
    manifest: options.manifest,
    workspaceDir,
    baseline,
    keepWorkspace: options.keepWorkspace,
    env: options.env,
    maxLogBytes: options.maxLogBytes
  });
};
