import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createSqliteRepositories, dbConfig } from "./index";

const tempDbPath = (): string => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "agent-test-db-"));
  return path.join(directory, "test.sqlite");
};

test("migrations create the metadata schema and are idempotent", async () => {
  const repositories = await createSqliteRepositories(dbConfig(tempDbPath()));
  await repositories.importRoster({
    runners: [
      {
        id: "generic",
        displayName: "Generic CLI",
        kind: "generic-cli",
        command: "agent",
        tags: ["local"]
      }
    ],
    models: [],
    gates: []
  });
  await repositories.importRoster({
    runners: [
      {
        id: "generic",
        displayName: "Generic CLI Updated",
        kind: "generic-cli",
        command: "agent",
        tags: ["local", "updated"]
      }
    ],
    models: [],
    gates: []
  });

  const runners = await repositories.runners.list({ tag: "updated" });
  assert.equal(runners.length, 1);
  assert.equal(runners[0]?.displayName, "Generic CLI Updated");
});

test("repositories persist roster, runs, and attempts", async () => {
  const repositories = await createSqliteRepositories(dbConfig(tempDbPath()));

  const runner = await repositories.runners.create({
    id: "kloo",
    displayName: "Kloo",
    kind: "kloo",
    command: "kloo",
    mode: "tmux",
    tags: ["subscription"]
  });
  const model = await repositories.models.create({
    id: "codex55",
    displayName: "Codex 5.5",
    provider: "openai",
    modelAlias: "gpt-5.5",
    runnerId: runner.id,
    costTier: "high",
    capabilities: ["code", "review"],
    tags: ["frontier"]
  });
  const gate = await repositories.gates.create({
    id: "gate-0",
    displayName: "Gate 0",
    difficulty: "smoke",
    tags: ["cheap"]
  });
  const run = await repositories.runs.create({
    id: "run-1",
    modelId: model.id,
    runnerId: runner.id,
    gateId: gate.id,
    status: "queued",
    settings: { maxAttempts: 1 }
  });
  const attempt = await repositories.attempts.create({
    id: "attempt-1",
    runId: run.id,
    attemptNumber: 1,
    status: "passed",
    command: "kloo run",
    exitCode: 0,
    verifierResult: "pass",
    changedFiles: ["src/index.ts"]
  });

  assert.equal((await repositories.models.list({ provider: "openai" })).length, 1);
  assert.equal((await repositories.models.list({ capability: "review" })).length, 1);
  assert.equal((await repositories.runs.list({ status: "queued" })).length, 1);
  assert.deepEqual((await repositories.attempts.listByRun(run.id)).map((item: { id: string }) => item.id), [attempt.id]);
});
