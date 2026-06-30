import assert from "node:assert/strict";
import test from "node:test";
import type { Gate, ModelProfile, Run, RunAttempt, Runner } from "@agent-test/core";
import { createReportJson, exportReportCsv, exportReportJson, exportReportMarkdown, type ReportInput } from "./index";

test("exports markdown summaries with grouped attempt details", () => {
  const markdown = exportReportMarkdown(fixtureReportInput());

  assert.match(markdown, /# agent_test Results Report/);
  assert.match(markdown, /Runs: 2 \| Attempts: 3 \| Passed: 1 \| Failed: 1/);
  assert.match(markdown, /run-new \| failed \| Local Model \(model-local\)/);
  assert.match(markdown, /## run-new/);
  assert.match(markdown, /2 \| failed \| 1.3 s \| 1 \| 1 \| 1 \| 0 \| protected path/);
});

test("exports CSV with stable ordering and escaped cells", () => {
  const csv = exportReportCsv(fixtureReportInput());

  assert.equal(csv.split("\n")[0], [
    "run_id",
    "status",
    "model",
    "runner",
    "gate",
    "attempts",
    "duration_ms",
    "tokens_input",
    "tokens_output",
    "cost_usd",
    "error",
    "artifact_path",
    "created_at"
  ].join(","));
  assert.match(csv, /^run-new,failed/m);
  assert.match(csv, /"Cards, Gate \(gate-cards\)"/);
  assert.match(csv, /"failed with ""quoted"", comma"/);
  assert.ok(csv.indexOf("run-new") < csv.indexOf("run-old"));
});

test("exports JSON shape with totals and resolved names", () => {
  const report = createReportJson(fixtureReportInput());
  const json = JSON.parse(exportReportJson(fixtureReportInput())) as typeof report;

  assert.deepEqual(report.totals, {
    runs: 2,
    attempts: 3,
    passed: 1,
    failed: 1,
    running: 0,
    queued: 0,
    cancelled: 0
  });
  assert.equal(json.generatedAt, "2026-06-30T12:00:00.000Z");
  assert.equal(json.runs[0]?.model.name, "Local Model");
  assert.equal(json.runs[0]?.runner.name, "Generic CLI");
  assert.equal(json.runs[0]?.gate.name, "Cards, Gate");
});

test("groups attempts by run and sorts attempts by attempt number", () => {
  const report = createReportJson(fixtureReportInput());

  assert.deepEqual(
    report.runs.find((run) => run.id === "run-new")?.attempts.map((attempt) => attempt.attemptNumber),
    [1, 2]
  );
  assert.deepEqual(
    report.runs.find((run) => run.id === "run-old")?.attempts.map((attempt) => attempt.status),
    ["passed"]
  );
});

const fixtureReportInput = (): ReportInput => ({
  generatedAt: "2026-06-30T12:00:00.000Z",
  runners: [runner],
  models: [model],
  gates: [gate],
  runs: [oldRun, newRun],
  attempts: [newAttempt2, oldAttempt, newAttempt1]
});

const runner: Runner = {
  id: "generic",
  displayName: "Generic CLI",
  kind: "generic-cli",
  command: "node",
  mode: "headless",
  tags: [],
  env: {},
  active: true,
  createdAt: "2026-06-30T08:00:00.000Z",
  updatedAt: "2026-06-30T08:00:00.000Z"
};

const model: ModelProfile = {
  id: "model-local",
  displayName: "Local Model",
  provider: "local",
  modelAlias: "fake-model",
  runnerId: "generic",
  costTier: "free",
  tags: [],
  capabilities: ["code"],
  active: true,
  createdAt: "2026-06-30T08:00:00.000Z",
  updatedAt: "2026-06-30T08:00:00.000Z"
};

const gate: Gate = {
  id: "gate-cards",
  displayName: "Cards, Gate",
  difficulty: "smoke",
  tags: ["cards"],
  active: true,
  createdAt: "2026-06-30T08:00:00.000Z",
  updatedAt: "2026-06-30T08:00:00.000Z"
};

const newRun: Run = {
  id: "run-new",
  modelId: "model-local",
  runnerId: "generic",
  gateId: "gate-cards",
  status: "failed",
  settings: {},
  durationMs: 1800,
  tokensInput: 12,
  tokensOutput: 34,
  costUsd: 0.0012,
  error: "failed with \"quoted\", comma",
  artifactPath: "/tmp/artifacts/run-new",
  createdAt: "2026-06-30T10:00:00.000Z",
  updatedAt: "2026-06-30T10:00:01.000Z"
};

const oldRun: Run = {
  id: "run-old",
  modelId: "model-local",
  runnerId: "generic",
  gateId: "gate-cards",
  status: "passed",
  settings: {},
  durationMs: 900,
  createdAt: "2026-06-30T09:00:00.000Z",
  updatedAt: "2026-06-30T09:00:01.000Z"
};

const newAttempt1: RunAttempt = {
  id: "attempt-new-1",
  runId: "run-new",
  attemptNumber: 1,
  status: "failed",
  exitCode: 2,
  changedFiles: [],
  protectedEdits: [],
  outsideAllowedEdits: [],
  error: "runner-exit-2",
  createdAt: "2026-06-30T10:00:00.000Z",
  updatedAt: "2026-06-30T10:00:00.500Z"
};

const newAttempt2: RunAttempt = {
  id: "attempt-new-2",
  runId: "run-new",
  attemptNumber: 2,
  status: "failed",
  durationMs: 1300,
  exitCode: 1,
  changedFiles: ["README.md"],
  protectedEdits: ["locked.txt"],
  outsideAllowedEdits: [],
  error: "protected path",
  artifactPath: "/tmp/artifacts/run-new/attempt-2",
  createdAt: "2026-06-30T10:00:01.000Z",
  updatedAt: "2026-06-30T10:00:02.000Z"
};

const oldAttempt: RunAttempt = {
  id: "attempt-old-1",
  runId: "run-old",
  attemptNumber: 1,
  status: "passed",
  durationMs: 900,
  exitCode: 0,
  changedFiles: ["README.md"],
  protectedEdits: [],
  outsideAllowedEdits: [],
  createdAt: "2026-06-30T09:00:00.000Z",
  updatedAt: "2026-06-30T09:00:01.000Z"
};
