CREATE TABLE IF NOT EXISTS schema_migrations (
  version INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  applied_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS runners (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  kind TEXT NOT NULL,
  command TEXT,
  mode TEXT NOT NULL,
  tags TEXT NOT NULL DEFAULT '[]',
  env TEXT NOT NULL DEFAULT '{}',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS models (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  provider TEXT NOT NULL,
  model_alias TEXT NOT NULL,
  runner_id TEXT NOT NULL,
  context_window INTEGER,
  cost_tier TEXT NOT NULL DEFAULT 'unknown',
  input_cost_per_million REAL,
  output_cost_per_million REAL,
  ram_gb REAL,
  self_host_notes TEXT,
  tags TEXT NOT NULL DEFAULT '[]',
  capabilities TEXT NOT NULL DEFAULT '[]',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (runner_id) REFERENCES runners(id) ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS gates (
  id TEXT PRIMARY KEY,
  display_name TEXT NOT NULL,
  description TEXT,
  difficulty TEXT,
  tags TEXT NOT NULL DEFAULT '[]',
  active INTEGER NOT NULL DEFAULT 1,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS runs (
  id TEXT PRIMARY KEY,
  model_id TEXT NOT NULL,
  runner_id TEXT NOT NULL,
  gate_id TEXT NOT NULL,
  status TEXT NOT NULL,
  settings TEXT NOT NULL DEFAULT '{}',
  started_at TEXT,
  completed_at TEXT,
  duration_ms INTEGER,
  tokens_input INTEGER,
  tokens_output INTEGER,
  cost_usd REAL,
  error TEXT,
  artifact_path TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (model_id) REFERENCES models(id) ON UPDATE CASCADE,
  FOREIGN KEY (runner_id) REFERENCES runners(id) ON UPDATE CASCADE,
  FOREIGN KEY (gate_id) REFERENCES gates(id) ON UPDATE CASCADE
);

CREATE TABLE IF NOT EXISTS run_attempts (
  id TEXT PRIMARY KEY,
  run_id TEXT NOT NULL,
  attempt_number INTEGER NOT NULL,
  status TEXT NOT NULL,
  command TEXT,
  exit_code INTEGER,
  verifier_result TEXT,
  duration_ms INTEGER,
  tokens_input INTEGER,
  tokens_output INTEGER,
  cost_usd REAL,
  changed_files TEXT NOT NULL DEFAULT '[]',
  protected_edits TEXT NOT NULL DEFAULT '[]',
  outside_allowed_edits TEXT NOT NULL DEFAULT '[]',
  log_excerpt TEXT,
  error TEXT,
  artifact_path TEXT,
  started_at TEXT,
  completed_at TEXT,
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  FOREIGN KEY (run_id) REFERENCES runs(id) ON DELETE CASCADE,
  UNIQUE (run_id, attempt_number)
);

CREATE INDEX IF NOT EXISTS idx_models_runner_id ON models(runner_id);
CREATE INDEX IF NOT EXISTS idx_runs_model_gate ON runs(model_id, gate_id);
CREATE INDEX IF NOT EXISTS idx_runs_status ON runs(status);
CREATE INDEX IF NOT EXISTS idx_attempts_run_id ON run_attempts(run_id);
