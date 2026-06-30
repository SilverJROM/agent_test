import fs from "node:fs";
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
  const allowedPaths = hasNonEmptyStringArray(parsed.allowedPaths, `${manifestPath}: allowedPaths`);
  const protectedPaths = hasNonEmptyStringArray(parsed.protectedPaths, `${manifestPath}: protectedPaths`);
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
