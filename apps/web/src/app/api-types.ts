export interface AuthStatusResponse {
  authenticated: boolean;
}

export interface Runner {
  id: string;
  displayName: string;
  kind: string;
  command?: string;
  mode: string;
  tags: string[];
  active: boolean;
}

export interface ModelProfile {
  id: string;
  displayName: string;
  provider: string;
  modelAlias: string;
  runnerId: string;
  contextWindow?: number;
  costTier: string;
  ramGb?: number;
  selfHostNotes?: string;
  tags: string[];
  capabilities: string[];
  active: boolean;
}

export interface Gate {
  id: string;
  displayName: string;
  description?: string;
  difficulty?: string;
  tags: string[];
  active: boolean;
}

export interface Run {
  id: string;
  modelId: string;
  runnerId: string;
  gateId: string;
  status: string;
  settings: Record<string, unknown>;
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  tokensInput?: number;
  tokensOutput?: number;
  costUsd?: number;
  error?: string;
  artifactPath?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RunAttempt {
  id: string;
  runId: string;
  attemptNumber: number;
  status: string;
  command?: string;
  exitCode?: number;
  verifierResult?: string;
  durationMs?: number;
  tokensInput?: number;
  tokensOutput?: number;
  costUsd?: number;
  changedFiles: string[];
  protectedEdits: string[];
  outsideAllowedEdits: string[];
  logExcerpt?: string;
  error?: string;
  artifactPath?: string;
  startedAt?: string;
  completedAt?: string;
  createdAt: string;
  updatedAt: string;
}

export interface RunExecutionSettings {
  maxAttempts?: number;
  runnerTimeoutMs?: number;
  keepWorkspace?: boolean;
}

export interface ExecuteRunRequest {
  modelId: string;
  gateId: string;
  settings?: RunExecutionSettings;
}

export interface ExecuteRunResponse {
  run: Run;
  attempts: RunAttempt[];
}

export type ReportFormat = "markdown" | "csv" | "json";

export interface ReportExportResponse {
  format: ReportFormat;
  contentType: string;
  generatedAt: string;
  byteLength: number;
  content: string;
}

export interface DashboardData {
  models: ModelProfile[];
  runners: Runner[];
  gates: Gate[];
  runs: Run[];
}
