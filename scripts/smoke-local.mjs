#!/usr/bin/env node
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const rootDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const { createApiApp } = require("../apps/api/dist/main.js");
const { createSqliteRepositories, dbConfig } = require("../packages/db/dist/index.js");
const { exportReportCsv, exportReportJson, exportReportMarkdown } = require("../packages/report/dist/index.js");

const assert = (condition, message) => {
  if (!condition) {
    throw new Error(message);
  }
};

const requestJson = async (baseUrl, pathName, options = {}) => {
  const response = await fetch(`${baseUrl}${pathName}`, {
    method: options.method ?? "GET",
    headers: {
      ...(options.body === undefined ? {} : { "content-type": "application/json" }),
      ...(options.cookie === undefined ? {} : { cookie: options.cookie })
    },
    body: options.body === undefined ? undefined : JSON.stringify(options.body)
  });
  const body = await response.json();
  if (response.status !== options.status) {
    throw new Error(`${options.method ?? "GET"} ${pathName} expected ${options.status}, got ${response.status}: ${JSON.stringify(body)}`);
  }
  return {
    body,
    cookie: response.headers.get("set-cookie")?.split(";")[0]
  };
};

const listen = (app) =>
  new Promise((resolve) => {
    const server = http.createServer(app);
    server.listen(0, "127.0.0.1", () => {
      const address = server.address();
      if (!address || typeof address === "string") {
        throw new Error("Unable to determine smoke server address");
      }
      resolve({ server, baseUrl: `http://127.0.0.1:${address.port}` });
    });
  });

const closeServer = (server) =>
  new Promise((resolve, reject) => {
    server.close((error) => {
      if (error) reject(error);
      else resolve();
    });
  });

const tempRoot = fs.mkdtempSync(path.join(os.tmpdir(), "agent-test-smoke-"));
let server;

try {
  const repositories = await createSqliteRepositories(dbConfig(path.join(tempRoot, "smoke.sqlite")));
  const workspaceRoot = path.join(tempRoot, "workspaces");
  const artifactRoot = path.join(tempRoot, "artifacts");
  const reportRoot = path.join(tempRoot, "reports");
  fs.mkdirSync(reportRoot, { recursive: true });

  await repositories.runners.create({
    id: "generic-smoke",
    displayName: "Generic Smoke",
    kind: "generic-cli",
    command: process.execPath
  });
  await repositories.models.create({
    id: "model-smoke",
    displayName: "Smoke Model",
    provider: "local",
    modelAlias: "smoke-model",
    runnerId: "generic-smoke",
    costTier: "free",
    capabilities: ["smoke"]
  });
  await repositories.gates.create({
    id: "gate-0-smoke",
    displayName: "Gate 0 Smoke",
    difficulty: "smoke",
    tags: ["cheap", "deterministic"]
  });

  const app = createApiApp({
    repositories,
    auth: {
      password: "local-password",
      secret: "12345678901234567890123456789012"
    },
    execution: {
      workspaceRoot,
      artifactRoot,
      gateFixtureRoot: path.join(rootDir, "packages/gates/fixtures")
    }
  });
  const listening = await listen(app);
  server = listening.server;

  const login = await requestJson(listening.baseUrl, "/api/auth/login", {
    method: "POST",
    status: 200,
    body: { password: "local-password" }
  });
  assert(login.body.authenticated === true, "login did not authenticate");
  assert(login.cookie, "login did not return a session cookie");

  const runnerScript = [
    "const fs = require('node:fs');",
    "const path = require('node:path');",
    "const [workspace, promptFile, modelAlias, gateId, attemptNumber] = process.argv.slice(1);",
    "const prompt = fs.readFileSync(promptFile, 'utf8').trim();",
    "fs.writeFileSync(path.join(workspace, 'README.md'), `smoke:${prompt}:${modelAlias}:${gateId}:${attemptNumber}\\n`, 'utf8');",
    "console.log('smoke-runner-ok');"
  ].join("");

  const execution = await requestJson(listening.baseUrl, "/api/runs/execute", {
    method: "POST",
    status: 201,
    cookie: login.cookie,
    body: {
      runId: "run-smoke-local",
      modelId: "model-smoke",
      gateId: "gate-0-smoke",
      settings: {
        maxAttempts: 1,
        maxLogBytes: 200,
        runnerSettings: {
          args: ["-e", runnerScript, "{{workspace}}", "{{promptFile}}", "{{modelAlias}}", "{{gateId}}", "{{attemptNumber}}"]
        }
      }
    }
  });

  assert(execution.body.run.status === "passed", "smoke run did not pass");
  assert(execution.body.attempts.length === 1, "smoke run did not persist exactly one attempt");
  assert(execution.body.attempts[0].status === "passed", "smoke attempt did not pass");

  const persistedRuns = await repositories.runs.list();
  const persistedAttempts = await repositories.attempts.list();
  const models = await repositories.models.list();
  const gates = await repositories.gates.list();
  const runners = await repositories.runners.list();
  const run = persistedRuns.find((entry) => entry.id === "run-smoke-local");
  const attempt = persistedAttempts.find((entry) => entry.runId === "run-smoke-local");

  assert(run?.status === "passed", "persisted run is missing or not passed");
  assert(attempt?.status === "passed", "persisted attempt is missing or not passed");
  assert(run.artifactPath && fs.existsSync(run.artifactPath), "run artifact directory missing");
  assert(attempt.artifactPath && fs.existsSync(path.join(attempt.artifactPath, "prompt.md")), "attempt prompt artifact missing");
  assert(!fs.existsSync(path.join(workspaceRoot, "run-smoke-local-attempt-1")), "workspace was not cleaned up");

  const reportInput = {
    generatedAt: "2026-06-30T00:00:00.000Z",
    runs: persistedRuns,
    attempts: persistedAttempts,
    models,
    gates,
    runners
  };
  const markdown = exportReportMarkdown(reportInput);
  const csv = exportReportCsv(reportInput);
  const json = exportReportJson(reportInput);

  fs.writeFileSync(path.join(reportRoot, "smoke-report.md"), markdown, "utf8");
  fs.writeFileSync(path.join(reportRoot, "smoke-report.csv"), csv, "utf8");
  fs.writeFileSync(path.join(reportRoot, "smoke-report.json"), json, "utf8");

  assert(markdown.includes("run-smoke-local"), "markdown report missing smoke run");
  assert(csv.includes("run-smoke-local"), "csv report missing smoke run");
  assert(JSON.parse(json).totals.runs === 1, "json report totals are wrong");

  console.log("[agent_test][smoke] PASS: authenticated generic run persisted, exported, and cleaned up");
} finally {
  if (server) {
    await closeServer(server);
  }
  fs.rmSync(tempRoot, { recursive: true, force: true });
}
