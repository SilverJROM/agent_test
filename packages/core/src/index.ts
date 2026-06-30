import { z } from "zod";

const idSchema = z.string().trim().min(1).max(120).regex(/^[a-zA-Z0-9][a-zA-Z0-9._:-]*$/);
const tagsSchema = z.array(z.string().trim().min(1)).default([]);
const jsonRecordSchema = z.record(z.string(), z.unknown()).default({});
const isoDateSchema = z.string().datetime({ offset: true });

export const runnerKindSchema = z.enum(["kloo", "generic-cli", "manual"]);
export const runnerModeSchema = z.enum(["headless", "tmux", "manual"]);
export const runStatusSchema = z.enum(["queued", "running", "passed", "failed", "cancelled"]);
export const attemptStatusSchema = z.enum(["queued", "running", "passed", "failed", "error"]);
export const costTierSchema = z.enum(["free", "low", "medium", "high", "self-hosted", "unknown"]);

export const runnerSchema = z.object({
  id: idSchema,
  displayName: z.string().trim().min(1),
  kind: runnerKindSchema,
  command: z.string().trim().min(1).optional(),
  mode: runnerModeSchema.default("headless"),
  tags: tagsSchema,
  env: z.record(z.string(), z.string()).default({}),
  active: z.boolean().default(true),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema
});

export const createRunnerSchema = runnerSchema.omit({ createdAt: true, updatedAt: true }).partial({
  mode: true,
  tags: true,
  env: true,
  active: true
});
export const updateRunnerSchema = createRunnerSchema.omit({ id: true }).partial();

export const modelProfileSchema = z.object({
  id: idSchema,
  displayName: z.string().trim().min(1),
  provider: z.string().trim().min(1),
  modelAlias: z.string().trim().min(1),
  runnerId: idSchema,
  contextWindow: z.number().int().positive().optional(),
  costTier: costTierSchema.default("unknown"),
  inputCostPerMillion: z.number().nonnegative().optional(),
  outputCostPerMillion: z.number().nonnegative().optional(),
  ramGb: z.number().nonnegative().optional(),
  selfHostNotes: z.string().trim().optional(),
  tags: tagsSchema,
  capabilities: tagsSchema,
  active: z.boolean().default(true),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema
});

export const createModelProfileSchema = modelProfileSchema.omit({ createdAt: true, updatedAt: true }).partial({
  costTier: true,
  tags: true,
  capabilities: true,
  active: true
});
export const updateModelProfileSchema = createModelProfileSchema.omit({ id: true }).partial();

export const gateSchema = z.object({
  id: idSchema,
  displayName: z.string().trim().min(1),
  description: z.string().trim().optional(),
  difficulty: z.string().trim().min(1).optional(),
  tags: tagsSchema,
  active: z.boolean().default(true),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema
});

export const createGateSchema = gateSchema.omit({ createdAt: true, updatedAt: true }).partial({
  tags: true,
  active: true
});
export const updateGateSchema = createGateSchema.omit({ id: true }).partial();

export const runSchema = z.object({
  id: idSchema,
  modelId: idSchema,
  runnerId: idSchema,
  gateId: idSchema,
  status: runStatusSchema.default("queued"),
  settings: jsonRecordSchema,
  startedAt: isoDateSchema.optional(),
  completedAt: isoDateSchema.optional(),
  durationMs: z.number().int().nonnegative().optional(),
  tokensInput: z.number().int().nonnegative().optional(),
  tokensOutput: z.number().int().nonnegative().optional(),
  costUsd: z.number().nonnegative().optional(),
  error: z.string().optional(),
  artifactPath: z.string().optional(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema
});

export const createRunSchema = runSchema.omit({ createdAt: true, updatedAt: true }).partial({
  status: true,
  settings: true
});
export const updateRunSchema = createRunSchema.omit({ id: true, modelId: true, runnerId: true, gateId: true }).partial();

export const runAttemptSchema = z.object({
  id: idSchema,
  runId: idSchema,
  attemptNumber: z.number().int().positive(),
  status: attemptStatusSchema.default("queued"),
  command: z.string().optional(),
  exitCode: z.number().int().optional(),
  verifierResult: z.string().optional(),
  durationMs: z.number().int().nonnegative().optional(),
  tokensInput: z.number().int().nonnegative().optional(),
  tokensOutput: z.number().int().nonnegative().optional(),
  costUsd: z.number().nonnegative().optional(),
  changedFiles: z.array(z.string()).default([]),
  protectedEdits: z.array(z.string()).default([]),
  outsideAllowedEdits: z.array(z.string()).default([]),
  logExcerpt: z.string().optional(),
  error: z.string().optional(),
  artifactPath: z.string().optional(),
  startedAt: isoDateSchema.optional(),
  completedAt: isoDateSchema.optional(),
  createdAt: isoDateSchema,
  updatedAt: isoDateSchema
});

export const createRunAttemptSchema = runAttemptSchema.omit({ createdAt: true, updatedAt: true }).partial({
  status: true,
  changedFiles: true,
  protectedEdits: true,
  outsideAllowedEdits: true
});
export const updateRunAttemptSchema = createRunAttemptSchema.omit({
  id: true,
  runId: true,
  attemptNumber: true
}).partial();

export const rosterImportSchema = z.object({
  runners: z.array(createRunnerSchema).default([]),
  models: z.array(createModelProfileSchema).default([]),
  gates: z.array(createGateSchema).default([])
});

export const apiEnvSchema = z.object({
  AGENT_TEST_BIND_HOST: z.string().default("127.0.0.1"),
  AGENT_TEST_API_PORT: z.coerce.number().int().positive().default(3000),
  AGENT_TEST_DATA_DIR: z.string().default("./data"),
  AGENT_TEST_DB_PATH: z.string().optional(),
  AGENT_TEST_LOCAL_PASSWORD: z.string().min(1),
  AGENT_TEST_AUTH_SECRET: z.string().min(32),
  AGENT_TEST_AUTH_COOKIE_NAME: z.string().default("agent_test_session"),
  AGENT_TEST_AUTH_TTL_SECONDS: z.coerce.number().int().positive().default(60 * 60 * 8),
  AGENT_TEST_SEED_CONFIG: z.string().optional()
});

export type Runner = z.infer<typeof runnerSchema>;
export type CreateRunner = z.infer<typeof createRunnerSchema>;
export type UpdateRunner = z.infer<typeof updateRunnerSchema>;
export type RunnerKind = z.infer<typeof runnerKindSchema>;
export type RunnerMode = z.infer<typeof runnerModeSchema>;

export type ModelProfile = z.infer<typeof modelProfileSchema>;
export type CreateModelProfile = z.infer<typeof createModelProfileSchema>;
export type UpdateModelProfile = z.infer<typeof updateModelProfileSchema>;
export type CostTier = z.infer<typeof costTierSchema>;

export type Gate = z.infer<typeof gateSchema>;
export type CreateGate = z.infer<typeof createGateSchema>;
export type UpdateGate = z.infer<typeof updateGateSchema>;

export type Run = z.infer<typeof runSchema>;
export type CreateRun = z.infer<typeof createRunSchema>;
export type UpdateRun = z.infer<typeof updateRunSchema>;
export type RunStatus = z.infer<typeof runStatusSchema>;

export type RunAttempt = z.infer<typeof runAttemptSchema>;
export type CreateRunAttempt = z.infer<typeof createRunAttemptSchema>;
export type UpdateRunAttempt = z.infer<typeof updateRunAttemptSchema>;
export type AttemptStatus = z.infer<typeof attemptStatusSchema>;

export type RosterImport = z.infer<typeof rosterImportSchema>;
export type ApiEnv = z.infer<typeof apiEnvSchema>;

export interface ListFilters {
  active?: boolean;
  provider?: string;
  runnerId?: string;
  gateId?: string;
  modelId?: string;
  status?: string;
  tag?: string;
  capability?: string;
  costTier?: CostTier;
}

export interface MetadataRepository<TRecord, TCreate, TUpdate> {
  list(filters?: ListFilters): Promise<TRecord[]>;
  get(id: string): Promise<TRecord | undefined>;
  create(input: TCreate): Promise<TRecord>;
  update(id: string, input: TUpdate): Promise<TRecord>;
}

export interface RunnerRepository extends MetadataRepository<Runner, CreateRunner, UpdateRunner> {}
export interface ModelRepository extends MetadataRepository<ModelProfile, CreateModelProfile, UpdateModelProfile> {}
export interface GateRepository extends MetadataRepository<Gate, CreateGate, UpdateGate> {}
export interface RunRepository extends MetadataRepository<Run, CreateRun, UpdateRun> {}
export interface RunAttemptRepository extends MetadataRepository<RunAttempt, CreateRunAttempt, UpdateRunAttempt> {
  listByRun(runId: string): Promise<RunAttempt[]>;
}

export interface AgentTestRepositories {
  runners: RunnerRepository;
  models: ModelRepository;
  gates: GateRepository;
  runs: RunRepository;
  attempts: RunAttemptRepository;
}

export interface ConfigImportService {
  importRoster(input: RosterImport): Promise<{
    runners: number;
    models: number;
    gates: number;
  }>;
}
