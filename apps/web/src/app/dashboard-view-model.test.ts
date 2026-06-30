import assert from "node:assert/strict";
import test from "node:test";
import type { DashboardData, RunAttempt } from "./api-types";
import {
  activeGates,
  activeModels,
  buildExecuteRunRequest,
  countDashboardData,
  dashboardFilterOptions,
  emptyDashboardData,
  emptyHistoryFilters,
  emptyRosterFilters,
  filteredModels,
  filteredRecentRuns,
  filteredRuns,
  formatByteLength,
  formatDuration,
  latestRunSummary,
  launcherDisabledReason,
  launcherValidationMessage,
  recentRuns,
  reportFormatLabel,
  reportFormatOptions,
  statusClass,
  syncLauncherSelection,
  verifierSummary
} from "./dashboard-view-model";

test("counts dashboard metadata lists", () => {
  const data = emptyDashboardData();
  data.models.push({
    id: "model-a",
    displayName: "Model A",
    provider: "local",
    modelAlias: "local-a",
    runnerId: "runner-a",
    costTier: "unknown",
    tags: [],
    capabilities: [],
    active: true
  });
  data.runners.push({ id: "runner-a", displayName: "Runner A", kind: "generic-cli", mode: "headless", tags: [], active: true });
  data.gates.push({ id: "gate-a", displayName: "Gate A", tags: [], active: true });
  data.runs.push({
    id: "run-a",
    modelId: "model-a",
    runnerId: "runner-a",
    gateId: "gate-a",
    status: "queued",
    settings: {},
    createdAt: "2026-06-30T00:00:00.000Z",
    updatedAt: "2026-06-30T00:00:00.000Z"
  });

  assert.deepEqual(countDashboardData(data), { models: 1, runners: 1, gates: 1, runs: 1 });
});

test("orders recent runs newest first and caps the list", () => {
  const runs = [
    {
      id: "old",
      modelId: "m",
      runnerId: "r",
      gateId: "g",
      status: "passed",
      settings: {},
      createdAt: "2026-06-29T00:00:00.000Z",
      updatedAt: "2026-06-29T00:00:00.000Z"
    },
    {
      id: "new",
      modelId: "m",
      runnerId: "r",
      gateId: "g",
      status: "failed",
      settings: {},
      createdAt: "2026-06-30T00:00:00.000Z",
      updatedAt: "2026-06-30T00:00:00.000Z"
    }
  ];

  assert.deepEqual(recentRuns(runs, 1).map((run) => run.id), ["new"]);
});

test("formats status and duration display helpers", () => {
  assert.equal(statusClass("passed"), "status-ok");
  assert.equal(statusClass("failed"), "status-bad");
  assert.equal(statusClass("queued"), "status-warn");
  assert.equal(statusClass("manual"), "status-muted");
  assert.equal(formatDuration(undefined), "-");
  assert.equal(formatDuration(550), "550 ms");
  assert.equal(formatDuration(1250), "1.3 s");
});

test("formats report export labels and sizes", () => {
  assert.deepEqual(reportFormatOptions, [
    { value: "markdown", label: "Markdown" },
    { value: "csv", label: "CSV" },
    { value: "json", label: "JSON" }
  ]);
  assert.equal(reportFormatLabel("markdown"), "Markdown");
  assert.equal(formatByteLength(undefined), "-");
  assert.equal(formatByteLength(512), "512 B");
  assert.equal(formatByteLength(1536), "1.5 KB");
});

test("selects active model and gate defaults for the launcher", () => {
  const data = emptyDashboardData();
  data.models.push(
    {
      id: "inactive-model",
      displayName: "Inactive",
      provider: "local",
      modelAlias: "inactive",
      runnerId: "runner-a",
      costTier: "unknown",
      tags: [],
      capabilities: [],
      active: false
    },
    {
      id: "active-model",
      displayName: "Active",
      provider: "local",
      modelAlias: "active",
      runnerId: "runner-a",
      costTier: "unknown",
      tags: [],
      capabilities: [],
      active: true
    }
  );
  data.gates.push({ id: "gate-a", displayName: "Gate A", tags: [], active: true });

  const synced = syncLauncherSelection(data, {
    modelId: "inactive-model",
    gateId: "",
    maxAttempts: null,
    runnerTimeoutMs: null,
    keepWorkspace: false
  });

  assert.deepEqual(activeModels(data).map((model) => model.id), ["active-model"]);
  assert.deepEqual(activeGates(data).map((gate) => gate.id), ["gate-a"]);
  assert.equal(synced.modelId, "active-model");
  assert.equal(synced.gateId, "gate-a");
});

test("validates launcher state and builds execution request settings", () => {
  const data = emptyDashboardData();
  data.models.push({
    id: "model-a",
    displayName: "Model A",
    provider: "local",
    modelAlias: "model-a",
    runnerId: "runner-a",
    costTier: "unknown",
    tags: [],
    capabilities: [],
    active: true
  });
  data.gates.push({ id: "gate-a", displayName: "Gate A", tags: [], active: true });

  const state = {
    modelId: "model-a",
    gateId: "gate-a",
    maxAttempts: 2,
    runnerTimeoutMs: 5000,
    keepWorkspace: true
  };

  assert.equal(launcherValidationMessage(data, state), "");
  assert.equal(launcherDisabledReason(data, state, false, false), "");
  assert.deepEqual(buildExecuteRunRequest(state), {
    modelId: "model-a",
    gateId: "gate-a",
    settings: {
      maxAttempts: 2,
      runnerTimeoutMs: 5000,
      keepWorkspace: true
    }
  });

  assert.equal(
    launcherValidationMessage(data, { ...state, maxAttempts: 0 }),
    "Max attempts must be a positive whole number."
  );
  assert.equal(launcherDisabledReason(data, state, true, false), "Dashboard metadata is loading.");
});

test("summarizes verifier results from persisted attempt rows", () => {
  const attempt: RunAttempt = {
    id: "attempt-a",
    runId: "run-a",
    attemptNumber: 1,
    status: "failed",
    verifierResult: JSON.stringify({ passed: false, failureReasons: ["protected-path-edited"] }),
    changedFiles: ["README.md"],
    protectedEdits: ["locked.txt"],
    outsideAllowedEdits: [],
    createdAt: "2026-06-30T00:00:00.000Z",
    updatedAt: "2026-06-30T00:00:00.000Z"
  };

  assert.equal(verifierSummary(attempt), "failed: protected-path-edited");
  assert.equal(verifierSummary({ ...attempt, verifierResult: "plain verifier output" }), "plain verifier output");
});

test("derives dashboard filter options from loaded models and runs", () => {
  const data = filterFixture();

  assert.deepEqual(dashboardFilterOptions(data).roster.providers, [
    { value: "local", label: "local" },
    { value: "openrouter", label: "openrouter" }
  ]);
  assert.deepEqual(dashboardFilterOptions(data).roster.ramBuckets, [
    { value: "0-8", label: "0-8 GB" },
    { value: "17-32", label: "17-32 GB" },
    { value: "65-plus", label: "65+ GB" }
  ]);
  assert.deepEqual(dashboardFilterOptions(data).roster.capabilities, [
    { value: "cards", label: "cards" },
    { value: "coding", label: "coding" },
    { value: "local", label: "local" }
  ]);
  assert.deepEqual(dashboardFilterOptions(data).history.statuses, [
    { value: "failed", label: "failed" },
    { value: "passed", label: "passed" },
    { value: "running", label: "running" }
  ]);
});

test("filters model roster by metadata and latest result status", () => {
  const data = filterFixture();

  assert.deepEqual(
    filteredModels(data, { ...emptyRosterFilters(), provider: "local", capability: "cards" }).map((model) => model.id),
    ["model-a"]
  );
  assert.deepEqual(
    filteredModels(data, { ...emptyRosterFilters(), ramBucket: "65-plus" }).map((model) => model.id),
    ["model-c"]
  );
  assert.deepEqual(
    filteredModels(data, { ...emptyRosterFilters(), latestStatus: "failed" }).map((model) => model.id),
    ["model-a"]
  );
  assert.deepEqual(
    filteredModels(data, { ...emptyRosterFilters(), latestStatus: "passed" }, "gate-a").map((model) => model.id),
    ["model-a", "model-c"]
  );
});

test("filters run history before applying recent-run ordering and cap", () => {
  const data = filterFixture();
  const filters = { ...emptyHistoryFilters(), modelId: "model-a", status: "passed" };

  assert.deepEqual(filteredRuns(data.runs, filters).map((run) => run.id), ["run-a-old"]);
  assert.deepEqual(filteredRecentRuns(data.runs, { ...emptyHistoryFilters(), gateId: "gate-a" }).map((run) => run.id), [
    "run-c",
    "run-a-old"
  ]);
});

test("summarizes the latest run by model and optional gate", () => {
  const data = filterFixture();

  assert.deepEqual(latestRunSummary(data.runs, "model-a"), {
    status: "failed",
    gateId: "gate-b",
    durationMs: 1600,
    createdAt: "2026-06-30T12:00:00.000Z"
  });
  assert.deepEqual(latestRunSummary(data.runs, "model-a", "gate-a"), {
    status: "passed",
    gateId: "gate-a",
    durationMs: 850,
    createdAt: "2026-06-30T09:00:00.000Z"
  });
  assert.equal(latestRunSummary(data.runs, "missing-model"), undefined);
});

const filterFixture = (): DashboardData => ({
  models: [
    {
      id: "model-a",
      displayName: "Model A",
      provider: "local",
      modelAlias: "local-a",
      runnerId: "runner-a",
      costTier: "low",
      ramGb: 8,
      tags: [],
      capabilities: ["cards", "coding"],
      active: true
    },
    {
      id: "model-b",
      displayName: "Model B",
      provider: "openrouter",
      modelAlias: "remote-b",
      runnerId: "runner-b",
      costTier: "medium",
      ramGb: 24,
      tags: [],
      capabilities: ["coding"],
      active: true
    },
    {
      id: "model-c",
      displayName: "Model C",
      provider: "local",
      modelAlias: "local-c",
      runnerId: "runner-a",
      costTier: "high",
      ramGb: 96,
      tags: [],
      capabilities: ["local"],
      active: false
    }
  ],
  runners: [],
  gates: [],
  runs: [
    {
      id: "run-a-old",
      modelId: "model-a",
      runnerId: "runner-a",
      gateId: "gate-a",
      status: "passed",
      settings: {},
      durationMs: 850,
      createdAt: "2026-06-30T09:00:00.000Z",
      updatedAt: "2026-06-30T09:00:00.000Z"
    },
    {
      id: "run-a-new",
      modelId: "model-a",
      runnerId: "runner-a",
      gateId: "gate-b",
      status: "failed",
      settings: {},
      durationMs: 1600,
      createdAt: "2026-06-30T12:00:00.000Z",
      updatedAt: "2026-06-30T12:00:00.000Z"
    },
    {
      id: "run-b",
      modelId: "model-b",
      runnerId: "runner-b",
      gateId: "gate-b",
      status: "running",
      settings: {},
      createdAt: "2026-06-30T11:00:00.000Z",
      updatedAt: "2026-06-30T11:00:00.000Z"
    },
    {
      id: "run-c",
      modelId: "model-c",
      runnerId: "runner-a",
      gateId: "gate-a",
      status: "passed",
      settings: {},
      durationMs: 2500,
      createdAt: "2026-06-30T10:00:00.000Z",
      updatedAt: "2026-06-30T10:00:00.000Z"
    }
  ]
});
