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
  startedAt?: string;
  completedAt?: string;
  durationMs?: number;
  costUsd?: number;
  error?: string;
  createdAt: string;
}

export interface DashboardData {
  models: ModelProfile[];
  runners: Runner[];
  gates: Gate[];
  runs: Run[];
}
