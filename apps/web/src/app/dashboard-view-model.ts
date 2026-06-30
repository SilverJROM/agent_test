import type { DashboardData, ExecuteRunRequest, Gate, ModelProfile, ReportFormat, Run, RunAttempt } from "./api-types";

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

export interface RosterFilters {
  provider: string;
  runnerId: string;
  costTier: string;
  ramBucket: string;
  capability: string;
  latestStatus: string;
}

export interface HistoryFilters {
  modelId: string;
  gateId: string;
  status: string;
}

export interface FilterOption {
  value: string;
  label: string;
}

export interface DashboardFilterOptions {
  roster: {
    providers: FilterOption[];
    runners: FilterOption[];
    costTiers: FilterOption[];
    ramBuckets: FilterOption[];
    capabilities: FilterOption[];
    latestStatuses: FilterOption[];
  };
  history: {
    models: FilterOption[];
    gates: FilterOption[];
    statuses: FilterOption[];
  };
}

export interface LatestRunSummary {
  status: string;
  gateId: string;
  durationMs?: number;
  createdAt?: string;
}

export const noFilterValue = "";
export const noLatestRunValue = "__none__";
export const reportFormatOptions: FilterOption[] = [
  { value: "markdown", label: "Markdown" },
  { value: "csv", label: "CSV" },
  { value: "json", label: "JSON" }
];

export const emptyRosterFilters = (): RosterFilters => ({
  provider: noFilterValue,
  runnerId: noFilterValue,
  costTier: noFilterValue,
  ramBucket: noFilterValue,
  capability: noFilterValue,
  latestStatus: noFilterValue
});

export const emptyHistoryFilters = (): HistoryFilters => ({
  modelId: noFilterValue,
  gateId: noFilterValue,
  status: noFilterValue
});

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

export const dashboardFilterOptions = (data: DashboardData, latestGateId = noFilterValue): DashboardFilterOptions => {
  const latestStatuses = uniqueSorted(
    data.models.map((model) => latestRunSummary(data.runs, model.id, latestGateId)?.status ?? noLatestRunValue)
  );

  return {
    roster: {
      providers: optionsFromValues(data.models.map((model) => model.provider)),
      runners: optionsFromValues(data.models.map((model) => model.runnerId)),
      costTiers: optionsFromValues(data.models.map((model) => model.costTier)),
      ramBuckets: optionsFromValues(data.models.map((model) => ramBucketValue(model.ramGb)), ramBucketLabel),
      capabilities: optionsFromValues(data.models.flatMap((model) => model.capabilities)),
      latestStatuses: optionsFromValues(latestStatuses, latestStatusLabel)
    },
    history: {
      models: optionsFromValues(data.runs.map((run) => run.modelId)),
      gates: optionsFromValues(data.runs.map((run) => run.gateId)),
      statuses: optionsFromValues(data.runs.map((run) => run.status))
    }
  };
};

export const filteredModels = (data: DashboardData, filters: RosterFilters, latestGateId = noFilterValue): ModelProfile[] =>
  data.models.filter((model) => {
    const summary = latestRunSummary(data.runs, model.id, latestGateId);
    return matchesFilter(model.provider, filters.provider)
      && matchesFilter(model.runnerId, filters.runnerId)
      && matchesFilter(model.costTier, filters.costTier)
      && matchesFilter(ramBucketValue(model.ramGb), filters.ramBucket)
      && (filters.capability === noFilterValue || model.capabilities.includes(filters.capability))
      && matchesFilter(summary?.status ?? noLatestRunValue, filters.latestStatus);
  });

export const filteredRuns = (runs: Run[], filters: HistoryFilters): Run[] =>
  runs.filter((run) =>
    matchesFilter(run.modelId, filters.modelId)
    && matchesFilter(run.gateId, filters.gateId)
    && matchesFilter(run.status, filters.status)
  );

export const filteredRecentRuns = (runs: Run[], filters: HistoryFilters, limit = 10): Run[] =>
  recentRuns(filteredRuns(runs, filters), limit);

export const latestRunSummary = (runs: Run[], modelId: string, gateId = noFilterValue): LatestRunSummary | undefined => {
  const latest = recentRuns(
    runs.filter((run) => run.modelId === modelId && (gateId === noFilterValue || run.gateId === gateId)),
    1
  )[0];

  return latest
    ? {
        status: latest.status,
        gateId: latest.gateId,
        durationMs: latest.durationMs,
        createdAt: latest.createdAt
      }
    : undefined;
};

export const hasActiveRosterFilters = (filters: RosterFilters): boolean =>
  Object.values(filters).some((value) => value !== noFilterValue);

export const hasActiveHistoryFilters = (filters: HistoryFilters): boolean =>
  Object.values(filters).some((value) => value !== noFilterValue);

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

export const reportFormatLabel = (format: ReportFormat): string =>
  reportFormatOptions.find((option) => option.value === format)?.label ?? format;

export const formatByteLength = (byteLength: number | undefined): string => {
  if (byteLength === undefined) {
    return "-";
  }
  if (byteLength < 1024) {
    return `${byteLength} B`;
  }
  return `${(byteLength / 1024).toFixed(1)} KB`;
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

const matchesFilter = (value: string, filter: string): boolean => filter === noFilterValue || value === filter;

const optionsFromValues = (
  values: readonly string[],
  labelForValue: (value: string) => string = identityLabel
): FilterOption[] =>
  uniqueSorted(values)
    .filter((value) => value.length > 0)
    .map((value) => ({ value, label: labelForValue(value) }));

const uniqueSorted = (values: readonly string[]): string[] =>
  [...new Set(values)].sort((left, right) => left.localeCompare(right));

const identityLabel = (value: string): string => value;

const latestStatusLabel = (value: string): string => (value === noLatestRunValue ? "No runs" : value);

const ramBucketLabel = (value: string): string => {
  switch (value) {
    case "0-8":
      return "0-8 GB";
    case "9-16":
      return "9-16 GB";
    case "17-32":
      return "17-32 GB";
    case "33-64":
      return "33-64 GB";
    case "65-plus":
      return "65+ GB";
    default:
      return "Unspecified";
  }
};

const ramBucketValue = (ramGb: number | undefined): string => {
  if (ramGb === undefined) {
    return "unspecified";
  }
  if (ramGb <= 8) {
    return "0-8";
  }
  if (ramGb <= 16) {
    return "9-16";
  }
  if (ramGb <= 32) {
    return "17-32";
  }
  if (ramGb <= 64) {
    return "33-64";
  }
  return "65-plus";
};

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
