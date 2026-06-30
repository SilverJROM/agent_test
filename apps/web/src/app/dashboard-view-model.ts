import type { DashboardData, Run } from "./api-types";

export interface DashboardCounts {
  models: number;
  runners: number;
  gates: number;
  runs: number;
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

const timestamp = (value: string | undefined): number => {
  if (!value) {
    return 0;
  }
  const parsed = Date.parse(value);
  return Number.isFinite(parsed) ? parsed : 0;
};
