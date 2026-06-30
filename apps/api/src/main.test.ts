import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import request from "supertest";
import { createSqliteRepositories, dbConfig } from "@agent-test/db";
import { createApiApp } from "./main";

const testApp = async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "agent-test-api-"));
  const repositories = await createSqliteRepositories(dbConfig(path.join(directory, "api.sqlite")));
  const app = createApiApp({
    repositories,
    auth: {
      password: "local-password",
      secret: "12345678901234567890123456789012"
    }
  });
  return request.agent(app);
};

const executionTestApp = async () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "agent-test-api-exec-"));
  const repositories = await createSqliteRepositories(dbConfig(path.join(directory, "api.sqlite")));
  const workspaceRoot = path.join(directory, "workspaces");
  const artifactRoot = path.join(directory, "artifacts");
  const app = createApiApp({
    repositories,
    auth: {
      password: "local-password",
      secret: "12345678901234567890123456789012"
    },
    execution: {
      workspaceRoot,
      artifactRoot
    }
  });
  return {
    agent: request.agent(app),
    repositories,
    workspaceRoot,
    artifactRoot
  };
};

test("health and auth status are public while metadata routes require auth", async () => {
  const agent = await testApp();

  await agent.get("/api/health").expect(200).expect(({ body }) => {
    assert.equal(body.ok, true);
  });
  await agent.get("/api/auth/status").expect(200).expect(({ body }) => {
    assert.equal(body.authenticated, false);
  });
  await agent.get("/api/runners").expect(401);
  await agent.post("/api/runs/execute").send({ modelId: "model", gateId: "gate" }).expect(401);
});

test("login issues a session cookie and logout clears authenticated access", async () => {
  const agent = await testApp();

  await agent.post("/api/auth/login").send({ password: "bad-password" }).expect(401);
  await agent.post("/api/auth/login").send({ password: "local-password" }).expect(200).expect(({ body }) => {
    assert.equal(body.authenticated, true);
  });
  await agent.get("/api/auth/status").expect(200).expect(({ body }) => {
    assert.equal(body.authenticated, true);
  });
  await agent.get("/api/runners").expect(200);
  await agent.post("/api/auth/logout").expect(200);
  await agent.get("/api/runners").expect(401);
});

test("authenticated metadata routes create, update, filter, and list records", async () => {
  const agent = await testApp();
  await agent.post("/api/auth/login").send({ password: "local-password" }).expect(200);

  await agent
    .post("/api/runners")
    .send({ id: "generic", displayName: "Generic CLI", kind: "generic-cli", command: "agent", tags: ["local"] })
    .expect(201);
  await agent
    .patch("/api/runners/generic")
    .send({ tags: ["local", "patched"] })
    .expect(200)
    .expect(({ body }) => {
      assert.deepEqual(body.runner.tags, ["local", "patched"]);
    });

  await agent
    .post("/api/models")
    .send({
      id: "model-1",
      displayName: "Model 1",
      provider: "openai",
      modelAlias: "gpt-test",
      runnerId: "generic",
      costTier: "low",
      capabilities: ["code"],
      tags: ["fast"]
    })
    .expect(201);
  await agent
    .post("/api/gates")
    .send({ id: "gate-0", displayName: "Gate 0", difficulty: "smoke", tags: ["cheap"] })
    .expect(201);
  await agent
    .post("/api/runs")
    .send({
      id: "run-1",
      modelId: "model-1",
      runnerId: "generic",
      gateId: "gate-0",
      status: "queued",
      settings: { maxAttempts: 1 }
    })
    .expect(201);
  await agent
    .post("/api/attempts")
    .send({
      id: "attempt-1",
      runId: "run-1",
      attemptNumber: 1,
      status: "passed",
      command: "metadata-only",
      exitCode: 0,
      verifierResult: "pass"
    })
    .expect(201);

  await agent.get("/api/models?provider=openai").expect(200).expect(({ body }) => {
    assert.equal(body.models.length, 1);
    assert.equal(body.models[0].id, "model-1");
  });
  await agent.get("/api/runs/run-1/attempts").expect(200).expect(({ body }) => {
    assert.deepEqual(
      body.attempts.map((attempt: { id: string }) => attempt.id),
      ["attempt-1"]
    );
  });
});

test("report export route requires auth, returns package exports, and rejects unsupported formats", async () => {
  const agent = await testApp();

  await agent.get("/api/reports?format=json").expect(401);
  await agent.post("/api/auth/login").send({ password: "local-password" }).expect(200);
  await agent.get("/api/reports?format=xml").expect(400).expect(({ body }) => {
    assert.equal(body.error, "Unsupported report format");
    assert.deepEqual(body.formats, ["markdown", "csv", "json"]);
  });

  await agent
    .post("/api/runners")
    .send({ id: "report-runner", displayName: "Report Runner", kind: "generic-cli", command: "agent" })
    .expect(201);
  await agent
    .post("/api/models")
    .send({
      id: "report-model",
      displayName: "Report Model",
      provider: "local",
      modelAlias: "report-model",
      runnerId: "report-runner",
      costTier: "free"
    })
    .expect(201);
  await agent
    .post("/api/gates")
    .send({ id: "report-gate", displayName: "Report Gate", difficulty: "smoke" })
    .expect(201);
  await agent
    .post("/api/runs")
    .send({
      id: "report-run",
      modelId: "report-model",
      runnerId: "report-runner",
      gateId: "report-gate",
      status: "passed",
      settings: {},
      durationMs: 42
    })
    .expect(201);
  await agent
    .post("/api/attempts")
    .send({
      id: "report-attempt",
      runId: "report-run",
      attemptNumber: 1,
      status: "passed",
      exitCode: 0,
      changedFiles: ["README.md"],
      protectedEdits: [],
      outsideAllowedEdits: []
    })
    .expect(201);

  await agent.get("/api/reports?format=markdown").expect(200).expect(({ body }) => {
    assert.equal(body.format, "markdown");
    assert.equal(body.contentType, "text/markdown; charset=utf-8");
    assert.equal(typeof body.generatedAt, "string");
    assert.equal(body.byteLength, Buffer.byteLength(body.content, "utf8"));
    assert.match(body.content, /# agent_test Results Report/);
    assert.match(body.content, /report-run/);
    assert.match(body.content, /Report Model \(report-model\)/);
  });

  await agent.get("/api/reports?format=json").expect(200).expect(({ body }) => {
    assert.equal(body.format, "json");
    const report = JSON.parse(body.content);
    assert.equal(report.totals.runs, 1);
    assert.equal(report.totals.attempts, 1);
    assert.equal(report.runs[0].id, "report-run");
  });
});

test("authenticated run execution launches deterministic generic CLI and persists passed attempt history", async () => {
  const { agent, repositories, workspaceRoot } = await executionTestApp();
  await agent.post("/api/auth/login").send({ password: "local-password" }).expect(200);

  await repositories.runners.create({
    id: "generic",
    displayName: "Generic CLI",
    kind: "generic-cli",
    command: process.execPath
  });
  await repositories.models.create({
    id: "model-1",
    displayName: "Model 1",
    provider: "local",
    modelAlias: "fake-model",
    runnerId: "generic",
    costTier: "free"
  });
  await repositories.gates.create({
    id: "gate-1-structured-fix",
    displayName: "Gate 1",
    difficulty: "structured"
  });

  const script = [
    "const fs = require('node:fs');",
    "const path = require('node:path');",
    "const [workspace, promptFile, modelAlias, gateId, attemptNumber] = process.argv.slice(1);",
    "const prompt = fs.readFileSync(promptFile, 'utf8').trim();",
    "fs.writeFileSync(path.join(workspace, 'README.md'), JSON.stringify({ prompt, modelAlias, gateId, attemptNumber }), 'utf8');",
    "console.log('runner-ok:' + prompt + ':' + modelAlias + ':' + gateId + ':' + attemptNumber + ':' + 'x'.repeat(120));"
  ].join("");

  await agent
    .post("/api/runs/execute")
    .send({
      runId: "run-api-1",
      modelId: "model-1",
      gateId: "gate-1-structured-fix",
      settings: {
        maxAttempts: 2,
        maxLogBytes: 80,
        runnerSettings: {
          args: ["-e", script, "{{workspace}}", "{{promptFile}}", "{{modelAlias}}", "{{gateId}}", "{{attemptNumber}}"]
        }
      }
    })
    .expect(201)
    .expect(({ body }) => {
      assert.equal(body.run.id, "run-api-1");
      assert.equal(body.run.status, "passed");
      assert.equal(body.run.runnerId, "generic");
      assert.equal(body.run.modelId, "model-1");
      assert.equal(body.run.gateId, "gate-1-structured-fix");
      assert.equal(typeof body.run.startedAt, "string");
      assert.equal(typeof body.run.completedAt, "string");
      assert.equal(body.attempts.length, 1);
      assert.equal(body.attempts[0].status, "passed");
      assert.equal(body.attempts[0].attemptNumber, 1);
      assert.equal(body.attempts[0].exitCode, 0);
      assert.deepEqual(body.attempts[0].changedFiles, ["README.md"]);
      assert.deepEqual(body.attempts[0].protectedEdits, []);
      assert.deepEqual(body.attempts[0].outsideAllowedEdits, []);
      assert.match(body.attempts[0].command, /fake-model/);
      assert.ok(body.attempts[0].durationMs >= 0);
      assert.ok(body.attempts[0].logExcerpt.length <= 80);
      assert.equal(JSON.parse(body.attempts[0].verifierResult).passed, true);
      assert.equal(fs.existsSync(path.join(body.attempts[0].artifactPath, "prompt.md")), true);
    });

  const persistedRun = await repositories.runs.get("run-api-1");
  const persistedAttempts = await repositories.attempts.listByRun("run-api-1");

  assert.equal(persistedRun?.status, "passed");
  assert.equal(persistedAttempts.length, 1);
  assert.equal(persistedAttempts[0]?.status, "passed");
  assert.equal(fs.existsSync(path.join(workspaceRoot, "run-api-1-attempt-1")), false);
});

test("run execution retries failures only up to the gate manifest maxAttempts", async () => {
  const { agent, repositories } = await executionTestApp();
  await agent.post("/api/auth/login").send({ password: "local-password" }).expect(200);

  await repositories.runners.create({
    id: "generic-fail",
    displayName: "Generic CLI Failure",
    kind: "generic-cli",
    command: process.execPath
  });
  await repositories.models.create({
    id: "model-fail",
    displayName: "Model Failure",
    provider: "local",
    modelAlias: "fake-fail",
    runnerId: "generic-fail",
    costTier: "free"
  });
  await repositories.gates.create({
    id: "gate-1-structured-fix",
    displayName: "Gate 1",
    difficulty: "structured"
  });

  await agent
    .post("/api/runs/execute")
    .send({
      runId: "run-api-fail",
      modelId: "model-fail",
      gateId: "gate-1-structured-fix",
      settings: {
        maxAttempts: 5,
        runnerSettings: {
          args: ["-e", "console.error('runner-failed'); process.exit(2);"]
        }
      }
    })
    .expect(201)
    .expect(({ body }) => {
      assert.equal(body.run.status, "failed");
      assert.equal(body.attempts.length, 2);
      assert.deepEqual(
        body.attempts.map((attempt: { attemptNumber: number }) => attempt.attemptNumber),
        [1, 2]
      );
      assert.equal(body.attempts.every((attempt: { status: string }) => attempt.status === "failed"), true);
      assert.equal(body.attempts.every((attempt: { exitCode: number }) => attempt.exitCode === 2), true);
      assert.match(body.attempts[0].error, /runner-exit-2/);
    });
});
