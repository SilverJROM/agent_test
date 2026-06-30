import assert from "node:assert/strict";
import test from "node:test";
import { countDashboardData, emptyDashboardData, formatDuration, recentRuns, statusClass } from "./dashboard-view-model";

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
  data.runs.push({ id: "run-a", modelId: "model-a", runnerId: "runner-a", gateId: "gate-a", status: "queued", createdAt: "2026-06-30T00:00:00.000Z" });

  assert.deepEqual(countDashboardData(data), { models: 1, runners: 1, gates: 1, runs: 1 });
});

test("orders recent runs newest first and caps the list", () => {
  const runs = [
    { id: "old", modelId: "m", runnerId: "r", gateId: "g", status: "passed", createdAt: "2026-06-29T00:00:00.000Z" },
    { id: "new", modelId: "m", runnerId: "r", gateId: "g", status: "failed", createdAt: "2026-06-30T00:00:00.000Z" }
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
