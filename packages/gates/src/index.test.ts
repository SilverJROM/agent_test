import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import {
  assertSafeRelativePath,
  classifyWorkspaceChanges,
  createGateWorkspace,
  executeGateVerifierAttempt,
  type GateManifest,
  loadGateManifests,
  snapshotWorkspace
} from "./index";

const writeManifest = (folder: string, manifest: string): void => {
  const manifestPath = path.join(folder, "manifest.json");
  fs.writeFileSync(manifestPath, manifest, "utf8");
};

const makeTempDir = (label: string): string => {
  return fs.mkdtempSync(path.join(os.tmpdir(), `agent-test-gates-${label}-`));
};

const writeSeed = (root: string): string => {
  const sourceDir = path.join(root, "source");
  fs.mkdirSync(path.join(sourceDir, "src"), { recursive: true });
  fs.writeFileSync(path.join(sourceDir, "README.md"), "seed-readme\n", "utf8");
  fs.writeFileSync(path.join(sourceDir, "src", "app.ts"), "export const value = 1;\n", "utf8");
  fs.writeFileSync(path.join(sourceDir, "locked.txt"), "do not edit\n", "utf8");
  return sourceDir;
};

const manifestWithCommand = (
  commandScript: string,
  overrides: Partial<GateManifest> = {}
): GateManifest => {
  return {
    id: "test-gate",
    name: "Test Gate",
    description: "Test manifest",
    difficulty: "smoke",
    tags: ["test"],
    tasks: [
      {
        id: "task",
        prompt: "make the requested deterministic edit"
      }
    ],
    allowedPaths: ["README.md"],
    protectedPaths: ["locked.txt"],
    verifierCommands: [
      {
        command: process.execPath,
        args: ["-e", commandScript],
        timeoutMs: 2000
      }
    ],
    maxAttempts: 1,
    cleanupBehavior: "always",
    defaultRunPolicy: {
      stopOnFailure: true
    },
    ...overrides
  };
};

const cardsGateIds = [
  "cards-lucky9-gate5-core",
  "cards-pusoydos-gate5-rules",
  "cards-lucky9-gate6-table",
  "cards-pusoydos-gate6-table"
] as const;

const fixtureRoot = path.resolve(__dirname, "../fixtures");

const runCardsVerifierProbe = (fixtureId: (typeof cardsGateIds)[number]): void => {
  const fixtureDir = path.join(fixtureRoot, fixtureId);
  const result = spawnSync(process.execPath, ["locked-verifier/verify.mjs"], {
    cwd: fixtureDir,
    encoding: "utf8"
  });

  assert.notEqual(result.status, 0, `${fixtureId} verifier must fail against incomplete seed`);
  const output = `${result.stdout ?? ""}${result.stderr ?? ""}`;
  assert.match(output, /not implemented|Error/i, `${fixtureId} verifier must emit deterministic assertion/error output`);
};

test("loads built-in gate fixtures", () => {
  const manifests = loadGateManifests();

  assert.equal(manifests.length, 6);
  const gate0 = manifests.find((manifest) => manifest.id === "gate-0-smoke");
  const gate1 = manifests.find((manifest) => manifest.id === "gate-1-structured-fix");

  assert.ok(gate0);
  assert.ok(gate1);
  assert.equal(gate0?.tasks.length, 1);
  assert.equal(gate1?.tasks.length, 2);
  assert.equal(gate0?.maxAttempts, 1);
  assert.equal(gate1?.maxAttempts, 2);
  assert.equal(gate0?.defaultRunPolicy.stopOnFailure, true);
});

test("loads Cards Gate 5/6 cleanroom manifests with expected policy", () => {
  const manifests = loadGateManifests();

  for (const gateId of cardsGateIds) {
    const manifest = manifests.find((entry) => entry.id === gateId);
    assert.ok(manifest, `missing manifest for ${gateId}`);
    assert.deepEqual(manifest?.allowedPaths, ["src"]);
    assert.deepEqual(manifest?.protectedPaths, [
      "manifest.json",
      "locked-verifier",
      "fixtures",
      "package.json"
    ]);
    assert.equal(manifest?.verifierCommands[0]?.command, "node");
    assert.deepEqual(manifest?.verifierCommands[0]?.args, ["locked-verifier/verify.mjs"]);
    assert.equal(manifest?.cleanupBehavior, "on-success");
    assert.equal(manifest?.defaultRunPolicy.stopOnFailure, true);
  }

  const gate5 = manifests.filter((entry) => entry.id.endsWith("-gate5-core") || entry.id.endsWith("-gate5-rules"));
  const gate6 = manifests.filter((entry) => entry.id.endsWith("-gate6-table"));
  assert.equal(gate5.every((entry) => entry.maxAttempts === 3), true);
  assert.equal(gate6.every((entry) => entry.maxAttempts === 4), true);
});

test("Cards cleanroom fixtures include required files", () => {
  const requiredByGate: Record<(typeof cardsGateIds)[number], string[]> = {
    "cards-lucky9-gate5-core": [
      "manifest.json",
      "package.json",
      "src/lucky9-core.js",
      "locked-verifier/verify.mjs"
    ],
    "cards-pusoydos-gate5-rules": [
      "manifest.json",
      "package.json",
      "src/pusoydos-rules.js",
      "locked-verifier/verify.mjs"
    ],
    "cards-lucky9-gate6-table": [
      "manifest.json",
      "package.json",
      "src/lucky9-table.js",
      "fixtures/deck.json",
      "locked-verifier/verify.mjs"
    ],
    "cards-pusoydos-gate6-table": [
      "manifest.json",
      "package.json",
      "src/pusoydos-table.js",
      "fixtures/scenario.json",
      "locked-verifier/verify.mjs"
    ]
  };

  for (const gateId of cardsGateIds) {
    for (const relativePath of requiredByGate[gateId]) {
      const absolutePath = path.join(fixtureRoot, gateId, relativePath);
      assert.equal(fs.existsSync(absolutePath), true, `missing ${gateId}/${relativePath}`);
    }
  }
});

test("Cards cleanroom verifiers fail deterministically against incomplete seeds", () => {
  for (const gateId of cardsGateIds) {
    runCardsVerifierProbe(gateId);
  }
});

test("rejects malformed JSON and missing required fields", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "agent-test-gates-manifest-malformed-"));
  const gateDir = path.join(directory, "bad-gate");
  fs.mkdirSync(gateDir);
  fs.writeFileSync(
    path.join(gateDir, "manifest.json"),
    "{\"id\":\"gate-bad\",\"name\":\"Bad\",\"description\":\"d\",\"difficulty\":\"smoke\",\"tags\":[\"cheap\"],\"tasks\":[{\"id\":\"t\",\"prompt\":\"x\"}],\"allowedPaths\":[\"README.md\"],\"protectedPaths\":[],\"verifierCommands\":[{\"command\":\"node\",\"args\":[\"-e\"]}],\"maxAttempts\":1,\"cleanupBehavior\":\"always\",\"defaultRunPolicy\":{}}",
    "utf8"
  );

  assert.throws(() => {
    loadGateManifests({ rootDir: directory });
  }, /defaultRunPolicy.stopOnFailure must be a boolean/);
});

test("rejects missing manifest files", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "agent-test-gates-manifest-missing-"));
  fs.mkdirSync(path.join(directory, "no-manifest"));

  assert.throws(() => {
    loadGateManifests({ rootDir: directory });
  }, /Missing manifest.json/);
});

test("rejects duplicate gate ids", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "agent-test-gates-manifest-dupe-"));
  const gateA = path.join(directory, "gate-a");
  const gateB = path.join(directory, "gate-b");
  fs.mkdirSync(gateA);
  fs.mkdirSync(gateB);
  const manifest = JSON.stringify(
    {
      id: "duplicate-id",
      name: "Duplicate",
      description: "same id",
      difficulty: "smoke",
      tags: ["cheap"],
      tasks: [
        {
          id: "task-a",
          prompt: "Respond with exactly the text: OK"
        }
      ],
      allowedPaths: ["README.md"],
      protectedPaths: [],
      verifierCommands: [
        {
          command: "node",
          args: ["-e", "console.log('ok')"]
        }
      ],
      maxAttempts: 1,
      cleanupBehavior: "always",
      defaultRunPolicy: {
        stopOnFailure: true
      }
    },
    null,
    2
  );

  writeManifest(gateA, manifest);
  writeManifest(gateB, manifest);

  assert.throws(() => {
    loadGateManifests({ rootDir: directory });
  }, /Duplicate gate id 'duplicate-id'/);
});

test("workspace copy is isolated from source", () => {
  const root = makeTempDir("workspace-isolated");
  const sourceDir = writeSeed(root);
  const workspaceRoot = path.join(root, "workspaces");
  const { workspaceDir } = createGateWorkspace({
    sourceDir,
    workspaceRoot,
    workspaceId: "attempt-1"
  });

  fs.writeFileSync(path.join(workspaceDir, "README.md"), "workspace changed\n", "utf8");

  assert.equal(fs.readFileSync(path.join(sourceDir, "README.md"), "utf8"), "seed-readme\n");
  assert.equal(fs.readFileSync(path.join(workspaceDir, "README.md"), "utf8"), "workspace changed\n");
  assert.deepEqual(
    snapshotWorkspace(workspaceDir).map((entry) => entry.path),
    ["locked.txt", "README.md", "src/app.ts"]
  );
});

test("allowed edits pass and cleanup removes workspace", async () => {
  const root = makeTempDir("allowed-pass");
  const sourceDir = writeSeed(root);
  const workspaceRoot = path.join(root, "workspaces");
  const manifest = manifestWithCommand("require('node:fs').writeFileSync('README.md', 'allowed\\n')");

  const result = await executeGateVerifierAttempt({
    manifest,
    sourceDir,
    workspaceRoot,
    workspaceId: "attempt-allowed"
  });

  assert.equal(result.passed, true);
  assert.deepEqual(result.changedFiles, ["README.md"]);
  assert.deepEqual(result.protectedEdits, []);
  assert.deepEqual(result.outsideAllowedEdits, []);
  assert.equal(result.cleanedUp, true);
  assert.equal(fs.existsSync(result.workspaceDir), false);
  assert.equal(fs.readFileSync(path.join(sourceDir, "README.md"), "utf8"), "seed-readme\n");
});

test("protected edits fail and are reported even when otherwise allowed", async () => {
  const root = makeTempDir("protected-fail");
  const sourceDir = writeSeed(root);
  const manifest = manifestWithCommand("require('node:fs').writeFileSync('locked.txt', 'changed\\n')", {
    allowedPaths: ["README.md", "locked.txt"],
    protectedPaths: ["locked.txt"],
    cleanupBehavior: "never"
  });

  const result = await executeGateVerifierAttempt({
    manifest,
    sourceDir,
    workspaceRoot: path.join(root, "workspaces"),
    workspaceId: "attempt-protected"
  });

  assert.equal(result.passed, false);
  assert.deepEqual(result.changedFiles, ["locked.txt"]);
  assert.deepEqual(result.protectedEdits, ["locked.txt"]);
  assert.deepEqual(result.outsideAllowedEdits, []);
  assert.deepEqual(result.failureReasons, ["protected-path-edited"]);
  assert.equal(result.cleanedUp, false);
  assert.equal(fs.existsSync(result.workspaceDir), true);
});

test("outside-allowed edits fail and are reported", async () => {
  const root = makeTempDir("outside-fail");
  const sourceDir = writeSeed(root);
  const manifest = manifestWithCommand("require('node:fs').writeFileSync('src/app.ts', 'changed\\n')", {
    allowedPaths: ["README.md"],
    cleanupBehavior: "never"
  });

  const result = await executeGateVerifierAttempt({
    manifest,
    sourceDir,
    workspaceRoot: path.join(root, "workspaces"),
    workspaceId: "attempt-outside"
  });

  assert.equal(result.passed, false);
  assert.deepEqual(result.changedFiles, ["src/app.ts"]);
  assert.deepEqual(result.protectedEdits, []);
  assert.deepEqual(result.outsideAllowedEdits, ["src/app.ts"]);
  assert.deepEqual(result.failureReasons, ["outside-allowed-path-edited"]);
});

test("verifier failure captures exit status and deterministic log excerpts", async () => {
  const root = makeTempDir("verifier-fail");
  const sourceDir = writeSeed(root);
  const manifest = manifestWithCommand(
    "console.log('stdout-abcdef'); console.error('stderr-abcdef'); process.exit(7)",
    {
      cleanupBehavior: "never"
    }
  );

  const result = await executeGateVerifierAttempt({
    manifest,
    sourceDir,
    workspaceRoot: path.join(root, "workspaces"),
    workspaceId: "attempt-verifier-fail",
    maxLogBytes: 10
  });

  assert.equal(result.passed, false);
  assert.deepEqual(result.failureReasons, ["verifier-failed"]);
  assert.equal(result.verifier.commands.length, 1);
  assert.equal(result.verifier.commands[0]?.exitCode, 7);
  assert.equal(result.verifier.commands[0]?.stdoutExcerpt, "stdout-abc");
  assert.equal(result.verifier.commands[0]?.stderrExcerpt, "stderr-abc");
  assert.equal(result.verifier.commands[0]?.timedOut, false);
});

test("verifier timeout is captured deterministically", async () => {
  const root = makeTempDir("verifier-timeout");
  const sourceDir = writeSeed(root);
  const manifest = manifestWithCommand("setTimeout(() => console.log('late'), 2000)", {
    verifierCommands: [
      {
        command: process.execPath,
        args: ["-e", "setTimeout(() => console.log('late'), 2000)"],
        timeoutMs: 50
      }
    ],
    cleanupBehavior: "never"
  });

  const result = await executeGateVerifierAttempt({
    manifest,
    sourceDir,
    workspaceRoot: path.join(root, "workspaces"),
    workspaceId: "attempt-timeout"
  });

  assert.equal(result.passed, false);
  assert.equal(result.verifier.commands[0]?.timedOut, true);
  assert.deepEqual(result.failureReasons, ["verifier-failed"]);
});

test("cleanup keeps workspace when keep flag is set", async () => {
  const root = makeTempDir("keep-workspace");
  const sourceDir = writeSeed(root);
  const manifest = manifestWithCommand("console.log('ok')");

  const result = await executeGateVerifierAttempt({
    manifest,
    sourceDir,
    workspaceRoot: path.join(root, "workspaces"),
    workspaceId: "attempt-keep",
    keepWorkspace: true
  });

  assert.equal(result.passed, true);
  assert.equal(result.cleanedUp, false);
  assert.equal(fs.existsSync(result.workspaceDir), true);
});

test("path handling rejects absolute paths, traversal, and escaped workspace paths", () => {
  assert.throws(() => assertSafeRelativePath("/tmp/file"), /must not be absolute/);
  assert.throws(() => assertSafeRelativePath("../secret"), /must not contain traversal/);
  assert.throws(
    () => classifyWorkspaceChanges([{ path: "../secret", status: "modified" }], ["README.md"], []),
    /must not contain traversal/
  );
  assert.throws(
    () =>
      createGateWorkspace({
        sourceDir: "/tmp",
        workspaceRoot: makeTempDir("path-reject"),
        workspaceId: "../escape"
      }),
    /must not contain traversal/
  );
});
