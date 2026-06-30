import type { DashboardData, ExecuteRunRequest, Gate, ModelProfile, Run, RunAttempt } from "./api-types";

export interface DashboardCounts {
  models: number;
  runners: number;
  gates: number;
  runs: number;
}

export interface RunLauncherState {
  modelId: string;
  gateId: string;
  maxAttempts: number | null;
  runnerTimeoutMs: number | null;
  keepWorkspace: boolean;
}

export const emptyDashboardData = (): DashboardData => ({
  models: [],
  runners: [],
  gates: [],
  runs: []
});

export const countDashboardData = (data: DashboardData): DashboardCounts => ({
  models: data.models.length,
  runners: data.runners.length,
  gates: data.gates.length,
  runs: data.runs.length
});

export const activeModels = (data: DashboardData): ModelProfile[] =>
  data.models.filter((model) => model.active);

export const activeGates = (data: DashboardData): Gate[] =>
  data.gates.filter((gate) => gate.active);

export const recentRuns = (runs: Run[], limit = 10): Run[] =>
  [...runs]
    .sort((left, right) => timestamp(right.createdAt) - timestamp(left.createdAt))
    .slice(0, limit);

export const statusClass = (status: string): string => {
  const normalized = status.toLowerCase();
  if (["passed", "active", "authenticated"].includes(normalized)) return "status-ok";
  if (["failed", "error", "unauthenticated"].includes(normalized)) return "status-bad";
  if (["running", "queued"].includes(normalized)) return "status-warn";
  return "status-muted";
};

export const formatDuration = (durationMs: number | undefined): string => {
  if (durationMs === undefined) {
    return "-";
  }
  if (durationMs < 1000) {
    return `${durationMs} ms`;
  }
  return `${(durationMs / 1000).toFixed(1)} s`;
};

export const syncLauncherSelection = (data: DashboardData, state: RunLauncherState): RunLauncherState => {
  const models = activeModels(data);
  const gates = activeGates(data);
  const modelStillActive = models.some((model) => model.id === state.modelId);
  const gateStillActive = gates.some((gate) => gate.id === state.gateId);

  return {
    ...state,
    modelId: modelStillActive ? state.modelId : models[0]?.id ?? "",
    gateId: gateStillActive ? state.gateId : gates[0]?.id ?? ""
  };
};

export const launcherValidationMessage = (data: DashboardData, state: RunLauncherState): string => {
  if (activeModels(data).length === 0) {
    return "No active model is available.";
  }
  if (activeGates(data).length === 0) {
    return "No active gate is available.";
  }
  if (!activeModels(data).some((model) => model.id === state.modelId)) {
    return "Select an active model.";
  }
  if (!activeGates(data).some((gate) => gate.id === state.gateId)) {
    return "Select an active gate.";
  }
  if (!isEmptyOrPositiveInteger(state.maxAttempts)) {
    return "Max attempts must be a positive whole number.";
  }
  if (!isEmptyOrPositiveInteger(state.runnerTimeoutMs)) {
    return "Runner timeout must be a positive whole number of milliseconds.";
  }
  return "";
};

export const launcherDisabledReason = (
  data: DashboardData,
  state: RunLauncherState,
  metadataLoading: boolean,
  executing: boolean
): string => {
  if (metadataLoading) {
    return "Dashboard metadata is loading.";
  }
  if (executing) {
    return "Run execution is in progress.";
  }
  return launcherValidationMessage(data, state);
};

export const buildExecuteRunRequest = (state: RunLauncherState): ExecuteRunRequest => {
  const settings = {
    ...(state.maxAttempts !== null ? { maxAttempts: state.maxAttempts } : {}),
    ...(state.runnerTimeoutMs !== null ? { runnerTimeoutMs: state.runnerTimeoutMs } : {}),
    ...(state.keepWorkspace ? { keepWorkspace: true } : {})
  };

  return {
    modelId: state.modelId,
    gateId: state.gateId,
    ...(Object.keys(settings).length > 0 ? { settings } : {})
  };
};

export const selectedRun = (data: DashboardData, selectedRunId: string): Run | undefined =>
  data.runs.find((run) => run.id === selectedRunId);

export const countFiles = (files: readonly string[] | undefined): number => files?.length ?? 0;

export const verifierSummary = (attempt: RunAttempt): string => {
  if (!attempt.verifierResult) {
    return "-";
  }

  const parsed = parseVerifierResult(attempt.verifierResult);
  if (!parsed) {
    return truncate(attempt.verifierResult, 120);
  }

  const status = parsed.passed === true ? "passed" : "failed";
  const reasons = Array.isArray(parsed.failureReasons)
    ? parsed.failureReasons.filter((reason): reason is string => typeof reason === "string")
    : [];
  if (reasons.length > 0) {
    return truncate(`${status}: ${reasons.join(", ")}`, 120);
  }
  return status;
};

export const conciseText = (value: string | undefined, limit = 180): string => (value ? truncate(value, limit) : "-");

const isEmptyOrPositiveInteger = (value: number | null): boolean =>
  value === null || (Number.isInteger(value) && value >= 1);

const timestamp = (value: string | undefined): number => {
  if (!value) {
    return 0;
  }
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
};

const parseVerifierResult = (value: string): { passed?: unknown; failureReasons?: unknown } | undefined => {
  try {
    const parsed = JSON.parse(value) as unknown;
    return typeof parsed === "object" && parsed !== null ? parsed : undefined;
  } catch {
    return undefined;
  }
};

const truncate = (value: string, limit: number): string => {
  if (value.length <= limit) {
    return value;
  }
  return `${value.slice(0, Math.max(0, limit - 1))}...`;
};
