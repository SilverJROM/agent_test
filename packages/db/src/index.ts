import fs from "node:fs";
import path from "node:path";
import Database from "better-sqlite3";
import {
  type AgentTestRepositories,
  type ConfigImportService,
  type CreateGate,
  type CreateModelProfile,
  type CreateRun,
  type CreateRunAttempt,
  type CreateRunner,
  type Gate,
  type ListFilters,
  type ModelProfile,
  type RosterImport,
  type Runner,
  rosterImportSchema,
  type Run,
  type RunAttempt,
  type UpdateGate,
  type UpdateModelProfile,
  type UpdateRun,
  type UpdateRunAttempt,
  type UpdateRunner,
  createGateSchema,
  createModelProfileSchema,
  createRunAttemptSchema,
  createRunSchema,
  createRunnerSchema,
  gateSchema,
  modelProfileSchema,
  runAttemptSchema,
  runSchema,
  runnerSchema
} from "@agent-test/core";

export interface DbConfig {
  path: string;
  migrationsDirectory?: string;
}

type SqliteDatabase = Database.Database;
interface RunnerRow {
  id: string;
  display_name: string;
  kind: string;
  command: string | null;
  mode: string;
  tags: string;
  env: string;
  active: number;
  created_at: string;
  updated_at: string;
}

interface ModelRow {
  id: string;
  display_name: string;
  provider: string;
  model_alias: string;
  runner_id: string;
  context_window: number | null;
  cost_tier: string;
  input_cost_per_million: number | null;
  output_cost_per_million: number | null;
  ram_gb: number | null;
  self_host_notes: string | null;
  tags: string;
  capabilities: string;
  active: number;
  created_at: string;
  updated_at: string;
}

interface GateRow {
  id: string;
  display_name: string;
  description: string | null;
  difficulty: string | null;
  tags: string;
  active: number;
  created_at: string;
  updated_at: string;
}

interface RunRow {
  id: string;
  model_id: string;
  runner_id: string;
  gate_id: string;
  status: string;
  settings: string;
  started_at: string | null;
  completed_at: string | null;
  duration_ms: number | null;
  tokens_input: number | null;
  tokens_output: number | null;
  cost_usd: number | null;
  error: string | null;
  artifact_path: string | null;
  created_at: string;
  updated_at: string;
}

interface AttemptRow {
  id: string;
  run_id: string;
  attempt_number: number;
  status: string;
  command: string | null;
  exit_code: number | null;
  verifier_result: string | null;
  duration_ms: number | null;
  tokens_input: number | null;
  tokens_output: number | null;
  cost_usd: number | null;
  changed_files: string;
  protected_edits: string;
  outside_allowed_edits: string;
  log_excerpt: string | null;
  error: string | null;
  artifact_path: string | null;
  started_at: string | null;
  completed_at: string | null;
  created_at: string;
  updated_at: string;
}

export const dbConfig = (dbPath: string, migrationsDirectory?: string): DbConfig => ({
  path: dbPath,
  migrationsDirectory
});

export const openSqliteDatabase = (config: DbConfig): SqliteDatabase => {
  const directory = path.dirname(config.path);
  if (directory && directory !== ".") {
    fs.mkdirSync(directory, { recursive: true });
  }

  const db = new Database(config.path);
  db.pragma("foreign_keys = ON");
  db.pragma("journal_mode = WAL");
  return db;
};

export const defaultMigrationsDirectory = (): string => path.resolve(__dirname, "../migrations");

export const runMigrations = async (db: SqliteDatabase, migrationsDirectory = defaultMigrationsDirectory()): Promise<void> => {
  db.exec(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      version INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      applied_at TEXT NOT NULL
    );
  `);

  const files = fs
    .readdirSync(migrationsDirectory)
    .filter((file) => /^\d+_.+\.sql$/.test(file))
    .sort();

  const applied = new Set(
    db
      .prepare("SELECT version FROM schema_migrations")
      .all()
      .map((row) => Number((row as { version: number }).version))
  );

  for (const file of files) {
    const version = Number(file.split("_")[0]);
    if (applied.has(version)) {
      continue;
    }

    const sql = fs.readFileSync(path.join(migrationsDirectory, file), "utf8");
    const apply = db.transaction(() => {
      db.exec(sql);
      db.prepare("INSERT INTO schema_migrations (version, name, applied_at) VALUES (?, ?, ?)").run(
        version,
        file,
        new Date().toISOString()
      );
    });
    apply();
  }
};

export const createSqliteRepositories = async (config: DbConfig): Promise<AgentTestRepositories & ConfigImportService> => {
  const db = openSqliteDatabase(config);
  await runMigrations(db, config.migrationsDirectory);

  const repositories = {
    runners: new SqliteRunnerRepository(db),
    models: new SqliteModelRepository(db),
    gates: new SqliteGateRepository(db),
    runs: new SqliteRunRepository(db),
    attempts: new SqliteRunAttemptRepository(db)
  };

  return {
    ...repositories,
    importRoster: async (input: RosterImport) => importRoster(repositories, input)
  };
};

export const importRosterFromFile = async (
  repositories: AgentTestRepositories & ConfigImportService,
  filePath: string
): Promise<{ runners: number; models: number; gates: number }> => {
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8")) as unknown;
  return repositories.importRoster(rosterImportSchema.parse(raw));
};

const importRoster = async (
  repositories: AgentTestRepositories,
  input: RosterImport
): Promise<{ runners: number; models: number; gates: number }> => {
  const parsed = rosterImportSchema.parse(input);

  for (const runner of parsed.runners) {
    const existing = await repositories.runners.get(runner.id);
    if (existing) {
      await repositories.runners.update(runner.id, runner);
    } else {
      await repositories.runners.create(runner);
    }
  }

  for (const model of parsed.models) {
    const existing = await repositories.models.get(model.id);
    if (existing) {
      await repositories.models.update(model.id, model);
    } else {
      await repositories.models.create(model);
    }
  }

  for (const gate of parsed.gates) {
    const existing = await repositories.gates.get(gate.id);
    if (existing) {
      await repositories.gates.update(gate.id, gate);
    } else {
      await repositories.gates.create(gate);
    }
  }

  return {
    runners: parsed.runners.length,
    models: parsed.models.length,
    gates: parsed.gates.length
  };
};

class SqliteRunnerRepository {
  public constructor(private readonly db: SqliteDatabase) {}

  public async list(filters: ListFilters = {}): Promise<Runner[]> {
    return filterMetadata(
      this.db.prepare("SELECT * FROM runners ORDER BY id").all().map((row) => mapRunner(row as RunnerRow)),
      filters
    );
  }

  public async get(id: string): Promise<Runner | undefined> {
    const row = this.db.prepare("SELECT * FROM runners WHERE id = ?").get(id) as RunnerRow | undefined;
    return row ? mapRunner(row) : undefined;
  }

  public async create(input: CreateRunner): Promise<Runner> {
    const now = new Date().toISOString();
    const runner = runnerSchema.parse({ ...createRunnerSchema.parse(input), createdAt: now, updatedAt: now });
    this.db
      .prepare(
        `INSERT INTO runners (id, display_name, kind, command, mode, tags, env, active, created_at, updated_at)
         VALUES (@id, @displayName, @kind, @command, @mode, @tags, @env, @active, @createdAt, @updatedAt)`
      )
      .run(toRunnerParams(runner));
    return runner;
  }

  public async update(id: string, input: UpdateRunner): Promise<Runner> {
    const existing = await this.get(id);
    if (!existing) {
      throw new Error(`Runner not found: ${id}`);
    }
    const runner = runnerSchema.parse({
      ...existing,
      ...input,
      id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    });
    this.db
      .prepare(
        `UPDATE runners
         SET display_name = @displayName, kind = @kind, command = @command, mode = @mode, tags = @tags,
             env = @env, active = @active, updated_at = @updatedAt
         WHERE id = @id`
      )
      .run(toRunnerParams(runner));
    return runner;
  }
}

class SqliteModelRepository {
  public constructor(private readonly db: SqliteDatabase) {}

  public async list(filters: ListFilters = {}): Promise<ModelProfile[]> {
    return filterMetadata(
      this.db.prepare("SELECT * FROM models ORDER BY id").all().map((row) => mapModel(row as ModelRow)),
      filters
    );
  }

  public async get(id: string): Promise<ModelProfile | undefined> {
    const row = this.db.prepare("SELECT * FROM models WHERE id = ?").get(id) as ModelRow | undefined;
    return row ? mapModel(row) : undefined;
  }

  public async create(input: CreateModelProfile): Promise<ModelProfile> {
    const now = new Date().toISOString();
    const model = modelProfileSchema.parse({ ...createModelProfileSchema.parse(input), createdAt: now, updatedAt: now });
    this.db
      .prepare(
        `INSERT INTO models (
          id, display_name, provider, model_alias, runner_id, context_window, cost_tier,
          input_cost_per_million, output_cost_per_million, ram_gb, self_host_notes, tags,
          capabilities, active, created_at, updated_at
        )
        VALUES (
          @id, @displayName, @provider, @modelAlias, @runnerId, @contextWindow, @costTier,
          @inputCostPerMillion, @outputCostPerMillion, @ramGb, @selfHostNotes, @tags,
          @capabilities, @active, @createdAt, @updatedAt
        )`
      )
      .run(toModelParams(model));
    return model;
  }

  public async update(id: string, input: UpdateModelProfile): Promise<ModelProfile> {
    const existing = await this.get(id);
    if (!existing) {
      throw new Error(`Model not found: ${id}`);
    }
    const model = modelProfileSchema.parse({
      ...existing,
      ...input,
      id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    });
    this.db
      .prepare(
        `UPDATE models
         SET display_name = @displayName, provider = @provider, model_alias = @modelAlias, runner_id = @runnerId,
             context_window = @contextWindow, cost_tier = @costTier, input_cost_per_million = @inputCostPerMillion,
             output_cost_per_million = @outputCostPerMillion, ram_gb = @ramGb, self_host_notes = @selfHostNotes,
             tags = @tags, capabilities = @capabilities, active = @active, updated_at = @updatedAt
         WHERE id = @id`
      )
      .run(toModelParams(model));
    return model;
  }
}

class SqliteGateRepository {
  public constructor(private readonly db: SqliteDatabase) {}

  public async list(filters: ListFilters = {}): Promise<Gate[]> {
    return filterMetadata(
      this.db.prepare("SELECT * FROM gates ORDER BY id").all().map((row) => mapGate(row as GateRow)),
      filters
    );
  }

  public async get(id: string): Promise<Gate | undefined> {
    const row = this.db.prepare("SELECT * FROM gates WHERE id = ?").get(id) as GateRow | undefined;
    return row ? mapGate(row) : undefined;
  }

  public async create(input: CreateGate): Promise<Gate> {
    const now = new Date().toISOString();
    const gate = gateSchema.parse({ ...createGateSchema.parse(input), createdAt: now, updatedAt: now });
    this.db
      .prepare(
        `INSERT INTO gates (id, display_name, description, difficulty, tags, active, created_at, updated_at)
         VALUES (@id, @displayName, @description, @difficulty, @tags, @active, @createdAt, @updatedAt)`
      )
      .run(toGateParams(gate));
    return gate;
  }

  public async update(id: string, input: UpdateGate): Promise<Gate> {
    const existing = await this.get(id);
    if (!existing) {
      throw new Error(`Gate not found: ${id}`);
    }
    const gate = gateSchema.parse({
      ...existing,
      ...input,
      id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    });
    this.db
      .prepare(
        `UPDATE gates
         SET display_name = @displayName, description = @description, difficulty = @difficulty,
             tags = @tags, active = @active, updated_at = @updatedAt
         WHERE id = @id`
      )
      .run(toGateParams(gate));
    return gate;
  }
}

class SqliteRunRepository {
  public constructor(private readonly db: SqliteDatabase) {}

  public async list(filters: ListFilters = {}): Promise<Run[]> {
    return filterMetadata(
      this.db.prepare("SELECT * FROM runs ORDER BY created_at DESC, id").all().map((row) => mapRun(row as RunRow)),
      filters
    );
  }

  public async get(id: string): Promise<Run | undefined> {
    const row = this.db.prepare("SELECT * FROM runs WHERE id = ?").get(id) as RunRow | undefined;
    return row ? mapRun(row) : undefined;
  }

  public async create(input: CreateRun): Promise<Run> {
    const now = new Date().toISOString();
    const run = runSchema.parse({ ...createRunSchema.parse(input), createdAt: now, updatedAt: now });
    this.db
      .prepare(
        `INSERT INTO runs (
          id, model_id, runner_id, gate_id, status, settings, started_at, completed_at,
          duration_ms, tokens_input, tokens_output, cost_usd, error, artifact_path, created_at, updated_at
        )
        VALUES (
          @id, @modelId, @runnerId, @gateId, @status, @settings, @startedAt, @completedAt,
          @durationMs, @tokensInput, @tokensOutput, @costUsd, @error, @artifactPath, @createdAt, @updatedAt
        )`
      )
      .run(toRunParams(run));
    return run;
  }

  public async update(id: string, input: UpdateRun): Promise<Run> {
    const existing = await this.get(id);
    if (!existing) {
      throw new Error(`Run not found: ${id}`);
    }
    const run = runSchema.parse({
      ...existing,
      ...input,
      id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    });
    this.db
      .prepare(
        `UPDATE runs
         SET status = @status, settings = @settings, started_at = @startedAt, completed_at = @completedAt,
             duration_ms = @durationMs, tokens_input = @tokensInput, tokens_output = @tokensOutput,
             cost_usd = @costUsd, error = @error, artifact_path = @artifactPath, updated_at = @updatedAt
         WHERE id = @id`
      )
      .run(toRunParams(run));
    return run;
  }
}

class SqliteRunAttemptRepository {
  public constructor(private readonly db: SqliteDatabase) {}

  public async list(filters: ListFilters = {}): Promise<RunAttempt[]> {
    return filterMetadata(
      this.db
        .prepare("SELECT * FROM run_attempts ORDER BY run_id, attempt_number")
        .all()
        .map((row) => mapAttempt(row as AttemptRow)),
      filters
    );
  }

  public async listByRun(runId: string): Promise<RunAttempt[]> {
    return this.db
      .prepare("SELECT * FROM run_attempts WHERE run_id = ? ORDER BY attempt_number")
      .all(runId)
      .map((row) => mapAttempt(row as AttemptRow));
  }

  public async get(id: string): Promise<RunAttempt | undefined> {
    const row = this.db.prepare("SELECT * FROM run_attempts WHERE id = ?").get(id) as AttemptRow | undefined;
    return row ? mapAttempt(row) : undefined;
  }

  public async create(input: CreateRunAttempt): Promise<RunAttempt> {
    const now = new Date().toISOString();
    const attempt = runAttemptSchema.parse({ ...createRunAttemptSchema.parse(input), createdAt: now, updatedAt: now });
    this.db
      .prepare(
        `INSERT INTO run_attempts (
          id, run_id, attempt_number, status, command, exit_code, verifier_result, duration_ms,
          tokens_input, tokens_output, cost_usd, changed_files, protected_edits, outside_allowed_edits,
          log_excerpt, error, artifact_path, started_at, completed_at, created_at, updated_at
        )
        VALUES (
          @id, @runId, @attemptNumber, @status, @command, @exitCode, @verifierResult, @durationMs,
          @tokensInput, @tokensOutput, @costUsd, @changedFiles, @protectedEdits, @outsideAllowedEdits,
          @logExcerpt, @error, @artifactPath, @startedAt, @completedAt, @createdAt, @updatedAt
        )`
      )
      .run(toAttemptParams(attempt));
    return attempt;
  }

  public async update(id: string, input: UpdateRunAttempt): Promise<RunAttempt> {
    const existing = await this.get(id);
    if (!existing) {
      throw new Error(`Run attempt not found: ${id}`);
    }
    const attempt = runAttemptSchema.parse({
      ...existing,
      ...input,
      id,
      createdAt: existing.createdAt,
      updatedAt: new Date().toISOString()
    });
    this.db
      .prepare(
        `UPDATE run_attempts
         SET status = @status, command = @command, exit_code = @exitCode, verifier_result = @verifierResult,
             duration_ms = @durationMs, tokens_input = @tokensInput, tokens_output = @tokensOutput,
             cost_usd = @costUsd, changed_files = @changedFiles, protected_edits = @protectedEdits,
             outside_allowed_edits = @outsideAllowedEdits, log_excerpt = @logExcerpt, error = @error,
             artifact_path = @artifactPath, started_at = @startedAt, completed_at = @completedAt,
             updated_at = @updatedAt
         WHERE id = @id`
      )
      .run(toAttemptParams(attempt));
    return attempt;
  }
}

const mapRunner = (row: RunnerRow): Runner =>
  runnerSchema.parse({
    id: row.id,
    displayName: row.display_name,
    kind: row.kind,
    command: fromNullable(row.command),
    mode: row.mode,
    tags: parseJson<string[]>(row.tags),
    env: parseJson<Record<string, string>>(row.env),
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

const mapModel = (row: ModelRow): ModelProfile =>
  modelProfileSchema.parse({
    id: row.id,
    displayName: row.display_name,
    provider: row.provider,
    modelAlias: row.model_alias,
    runnerId: row.runner_id,
    contextWindow: fromNullable(row.context_window),
    costTier: row.cost_tier,
    inputCostPerMillion: fromNullable(row.input_cost_per_million),
    outputCostPerMillion: fromNullable(row.output_cost_per_million),
    ramGb: fromNullable(row.ram_gb),
    selfHostNotes: fromNullable(row.self_host_notes),
    tags: parseJson<string[]>(row.tags),
    capabilities: parseJson<string[]>(row.capabilities),
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

const mapGate = (row: GateRow): Gate =>
  gateSchema.parse({
    id: row.id,
    displayName: row.display_name,
    description: fromNullable(row.description),
    difficulty: fromNullable(row.difficulty),
    tags: parseJson<string[]>(row.tags),
    active: Boolean(row.active),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

const mapRun = (row: RunRow): Run =>
  runSchema.parse({
    id: row.id,
    modelId: row.model_id,
    runnerId: row.runner_id,
    gateId: row.gate_id,
    status: row.status,
    settings: parseJson<Record<string, unknown>>(row.settings),
    startedAt: fromNullable(row.started_at),
    completedAt: fromNullable(row.completed_at),
    durationMs: fromNullable(row.duration_ms),
    tokensInput: fromNullable(row.tokens_input),
    tokensOutput: fromNullable(row.tokens_output),
    costUsd: fromNullable(row.cost_usd),
    error: fromNullable(row.error),
    artifactPath: fromNullable(row.artifact_path),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

const mapAttempt = (row: AttemptRow): RunAttempt =>
  runAttemptSchema.parse({
    id: row.id,
    runId: row.run_id,
    attemptNumber: row.attempt_number,
    status: row.status,
    command: fromNullable(row.command),
    exitCode: fromNullable(row.exit_code),
    verifierResult: fromNullable(row.verifier_result),
    durationMs: fromNullable(row.duration_ms),
    tokensInput: fromNullable(row.tokens_input),
    tokensOutput: fromNullable(row.tokens_output),
    costUsd: fromNullable(row.cost_usd),
    changedFiles: parseJson<string[]>(row.changed_files),
    protectedEdits: parseJson<string[]>(row.protected_edits),
    outsideAllowedEdits: parseJson<string[]>(row.outside_allowed_edits),
    logExcerpt: fromNullable(row.log_excerpt),
    error: fromNullable(row.error),
    artifactPath: fromNullable(row.artifact_path),
    startedAt: fromNullable(row.started_at),
    completedAt: fromNullable(row.completed_at),
    createdAt: row.created_at,
    updatedAt: row.updated_at
  });

const toRunnerParams = (runner: Runner) => ({
  ...runner,
  command: runner.command ?? null,
  tags: JSON.stringify(runner.tags),
  env: JSON.stringify(runner.env),
  active: runner.active ? 1 : 0
});

const toModelParams = (model: ModelProfile) => ({
  ...model,
  contextWindow: model.contextWindow ?? null,
  inputCostPerMillion: model.inputCostPerMillion ?? null,
  outputCostPerMillion: model.outputCostPerMillion ?? null,
  ramGb: model.ramGb ?? null,
  selfHostNotes: model.selfHostNotes ?? null,
  tags: JSON.stringify(model.tags),
  capabilities: JSON.stringify(model.capabilities),
  active: model.active ? 1 : 0
});

const toGateParams = (gate: Gate) => ({
  ...gate,
  description: gate.description ?? null,
  difficulty: gate.difficulty ?? null,
  tags: JSON.stringify(gate.tags),
  active: gate.active ? 1 : 0
});

const toRunParams = (run: Run) => ({
  ...run,
  settings: JSON.stringify(run.settings),
  startedAt: run.startedAt ?? null,
  completedAt: run.completedAt ?? null,
  durationMs: run.durationMs ?? null,
  tokensInput: run.tokensInput ?? null,
  tokensOutput: run.tokensOutput ?? null,
  costUsd: run.costUsd ?? null,
  error: run.error ?? null,
  artifactPath: run.artifactPath ?? null
});

const toAttemptParams = (attempt: RunAttempt) => ({
  ...attempt,
  command: attempt.command ?? null,
  exitCode: attempt.exitCode ?? null,
  verifierResult: attempt.verifierResult ?? null,
  durationMs: attempt.durationMs ?? null,
  tokensInput: attempt.tokensInput ?? null,
  tokensOutput: attempt.tokensOutput ?? null,
  costUsd: attempt.costUsd ?? null,
  changedFiles: JSON.stringify(attempt.changedFiles),
  protectedEdits: JSON.stringify(attempt.protectedEdits),
  outsideAllowedEdits: JSON.stringify(attempt.outsideAllowedEdits),
  logExcerpt: attempt.logExcerpt ?? null,
  error: attempt.error ?? null,
  artifactPath: attempt.artifactPath ?? null,
  startedAt: attempt.startedAt ?? null,
  completedAt: attempt.completedAt ?? null
});

interface FilterableRecord {
  active?: boolean;
  provider?: string;
  runnerId?: string;
  gateId?: string;
  modelId?: string;
  status?: string;
  costTier?: string;
  tags?: string[];
  capabilities?: string[];
}

const filterMetadata = <T extends FilterableRecord>(records: T[], filters: ListFilters): T[] =>
  records.filter((record) => {
    if (filters.active !== undefined && record.active !== filters.active) return false;
    if (filters.provider && record.provider !== filters.provider) return false;
    if (filters.runnerId && record.runnerId !== filters.runnerId) return false;
    if (filters.gateId && record.gateId !== filters.gateId) return false;
    if (filters.modelId && record.modelId !== filters.modelId) return false;
    if (filters.status && record.status !== filters.status) return false;
    if (filters.costTier && record.costTier !== filters.costTier) return false;
    if (filters.tag && !(record.tags ?? []).includes(filters.tag)) return false;
    if (filters.capability && !(record.capabilities ?? []).includes(filters.capability)) return false;
    return true;
  });

const parseJson = <T>(value: string): T => JSON.parse(value) as T;
const fromNullable = <T>(value: T | null): T | undefined => (value === null ? undefined : value);
