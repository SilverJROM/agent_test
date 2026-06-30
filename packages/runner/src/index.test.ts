import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { createRunnerAdapter, type RunnerProfile } from "./index";

const makeWorkspace = (label: string): string => {
  return fs.mkdtempSync(path.join(os.tmpdir(), `agent-test-runner-${label}-`));
};

const genericRunner = (command = process.execPath): RunnerProfile => {
  return {
    id: "generic-node",
    kind: "generic-cli",
    command,
    mode: "headless",
    env: {
      RUNNER_TEST_ENV: "runner-env"
    }
  };
};

test("generic CLI executes a templated Node fixture in the isolated workspace", async () => {
  const workspaceDir = makeWorkspace("generic-exec");
  const outputPath = path.join(workspaceDir, "runner-output.json");
  const script = [
    "const fs = require('node:fs');",
    "const path = require('node:path');",
    "const [workspace, prompt, modelAlias, gateId, attemptNumber] = process.argv.slice(1);",
    "fs.writeFileSync(path.join(workspace, 'runner-output.json'), JSON.stringify({",
    "  cwd: process.cwd(), workspace, prompt, modelAlias, gateId, attemptNumber, env: process.env.RUNNER_TEST_ENV",
    "}), 'utf8');"
  ].join("");

  const adapter = createRunnerAdapter(genericRunner());
  const result = await adapter.execute({
    runner: genericRunner(),
    workspaceDir,
    taskPrompt: "write a deterministic file",
    modelAlias: "codex-test",
    gateId: "gate-0-smoke",
    attemptNumber: 2,
    settings: {
      args: ["-e", script, "{{workspace}}", "{{prompt}}", "{{modelAlias}}", "{{gateId}}", "{{attemptNumber}}"]
    },
    env: {
      REQUEST_ENV: "request-env"
    }
  });

  assert.equal(result.exitCode, 0);
  assert.equal(result.timedOut, false);
  assert.deepEqual(result.argv.slice(0, 3), [process.execPath, "-e", script]);
  const payload = JSON.parse(fs.readFileSync(outputPath, "utf8")) as Record<string, string>;
  assert.equal(payload.cwd, workspaceDir);
  assert.equal(payload.workspace, workspaceDir);
  assert.equal(payload.prompt, "write a deterministic file");
  assert.equal(payload.modelAlias, "codex-test");
  assert.equal(payload.gateId, "gate-0-smoke");
  assert.equal(payload.attemptNumber, "2");
  assert.equal(payload.env, "runner-env");
});

test("generic CLI does not shell-expand injected prompt characters", async () => {
  const workspaceDir = makeWorkspace("generic-injection");
  const markerPath = path.join(os.tmpdir(), `agent-test-runner-injection-${Date.now()}`);
  const outputPath = path.join(workspaceDir, "literal-prompt.txt");
  const injectedPrompt = `literal; touch ${markerPath}`;
  const script = [
    "const fs = require('node:fs');",
    "const [outputPath, prompt] = process.argv.slice(1);",
    "fs.writeFileSync(outputPath, prompt, 'utf8');"
  ].join("");

  const adapter = createRunnerAdapter(genericRunner());
  const result = await adapter.execute({
    runner: genericRunner(),
    workspaceDir,
    taskPrompt: injectedPrompt,
    settings: {
      args: ["-e", script, "{{workspace}}/literal-prompt.txt", "{{prompt}}"]
    }
  });

  assert.equal(result.exitCode, 0);
  assert.equal(fs.readFileSync(outputPath, "utf8"), injectedPrompt);
  assert.equal(fs.existsSync(markerPath), false);
});

test("generic CLI reports timeouts deterministically", async () => {
  const workspaceDir = makeWorkspace("generic-timeout");
  const adapter = createRunnerAdapter(genericRunner());
  const result = await adapter.execute({
    runner: genericRunner(),
    workspaceDir,
    timeoutMs: 50,
    settings: {
      args: ["-e", "setTimeout(() => {}, 1000);"]
    }
  });

  assert.equal(result.timedOut, true);
  assert.notEqual(result.exitCode, 0);
  assert.match(result.command, /node/);
  assert.ok(result.durationMs < 1000);
});

test("Kloo headless command construction includes model, context, effort, workspace, and prompt settings", () => {
  const workspaceDir = makeWorkspace("kloo-headless");
  const promptFilePath = path.join(workspaceDir, "prompt.md");
  const runner: RunnerProfile = {
    id: "kloo-headless",
    kind: "kloo",
    command: "kloo",
    mode: "headless",
    env: {
      KLOO_HOME: "/tmp/kloo-home"
    }
  };

  const adapter = createRunnerAdapter(runner);
  const command = adapter.buildCommand({
    runner,
    workspaceDir,
    promptFilePath,
    modelAlias: "kloo-model",
    gateId: "gate-1",
    attemptNumber: 3,
    settings: {
      baseArgs: ["run"],
      ctx: 128000,
      temperature: 0.2,
      effort: "high",
      maxSteps: 12,
      extraArgs: ["--gate", "{{gateId}}"]
    }
  });

  assert.equal(command.executionMode, "process");
  assert.equal(command.executable, "kloo");
  assert.deepEqual(command.args, [
    "run",
    "--model",
    "kloo-model",
    "--workspace",
    workspaceDir,
    "--prompt-file",
    promptFilePath,
    "--ctx",
    "128000",
    "--temperature",
    "0.2",
    "--effort",
    "high",
    "--max-steps",
    "12",
    "--gate",
    "gate-1"
  ]);
  assert.equal(command.env.KLOO_HOME, "/tmp/kloo-home");
  assert.equal(command.metadata?.tmuxCapable, false);
});

test("Kloo tmux mode returns tmux-capable metadata without executing real tmux", async () => {
  const workspaceDir = makeWorkspace("kloo-tmux");
  const runner: RunnerProfile = {
    id: "kloo-tmux",
    kind: "kloo",
    command: "kloo",
    mode: "tmux"
  };

  const adapter = createRunnerAdapter(runner);
  const command = adapter.buildCommand({
    runner,
    workspaceDir,
    taskPrompt: "apply the gate fix",
    modelAlias: "kloo-model",
    gateId: "gate-2",
    attemptNumber: 4,
    settings: {
      baseArgs: ["run"],
      effort: "medium",
      tmuxSessionName: "runner-{{attemptNumber}}"
    }
  });

  assert.equal(command.executionMode, "tmux-launch");
  assert.equal(command.executable, "tmux");
  assert.deepEqual(command.args.slice(0, 6), ["new-session", "-d", "-s", "runner-4", "-c", workspaceDir]);
  assert.match(command.args[6] ?? "", /^kloo run --model kloo-model --workspace /);
  assert.equal(command.metadata?.tmuxCapable, true);
  assert.equal(command.metadata?.tmuxSessionName, "runner-4");
  assert.deepEqual((command.metadata?.innerCommand as { executable: string; args: string[] }).args.slice(0, 4), [
    "run",
    "--model",
    "kloo-model",
    "--workspace"
  ]);

  const result = await adapter.execute({
    runner,
    workspaceDir,
    taskPrompt: "apply the gate fix",
    modelAlias: "kloo-model",
    gateId: "gate-2",
    attemptNumber: 4,
    settings: {
      baseArgs: ["run"],
      effort: "medium",
      tmuxSessionName: "runner-{{attemptNumber}}"
    }
  });

  assert.equal(result.executionMode, "tmux-launch");
  assert.equal(result.exitCode, null);
  assert.equal(result.timedOut, false);
  assert.match(result.logExcerpt, /tmux launch command prepared/);
});

test("unsupported and manual runners fail clearly", () => {
  assert.throws(
    () =>
      createRunnerAdapter({
        id: "manual",
        kind: "manual",
        mode: "manual"
      }),
    /Manual runners cannot be executed/
  );

  assert.throws(
    () =>
      createRunnerAdapter({
        id: "unknown",
        kind: "custom" as RunnerProfile["kind"]
      }),
    /Unsupported runner kind: custom/
  );
});
