import assert from "node:assert/strict";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";
import { loadGateManifests } from "./index";

const writeManifest = (folder: string, manifest: string): void => {
  const manifestPath = path.join(folder, "manifest.json");
  fs.writeFileSync(manifestPath, manifest, "utf8");
};

test("loads built-in gate fixtures", () => {
  const manifests = loadGateManifests();

  assert.equal(manifests.length, 2);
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
