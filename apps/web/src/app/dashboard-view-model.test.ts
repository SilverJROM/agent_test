import assert from "node:assert/strict";
import test from "node:test";
import type { RunAttempt } from "./api-types";
import {
  activeGates,
  activeModels,
  buildExecuteRunRequest,
  countDashboardData,
  emptyDashboardData,
  formatDuration,
  launcherDisabledReason,
  launcherValidationMessage,
  recentRuns,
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
