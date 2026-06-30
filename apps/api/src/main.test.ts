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

test("health and auth status are public while metadata routes require auth", async () => {
  const agent = await testApp();

  await agent.get("/api/health").expect(200).expect(({ body }) => {
    assert.equal(body.ok, true);
  });
  await agent.get("/api/auth/status").expect(200).expect(({ body }) => {
    assert.equal(body.authenticated, false);
  });
  await agent.get("/api/runners").expect(401);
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
