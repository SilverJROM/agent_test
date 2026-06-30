---
source: codex/dev
date: 2026-06-30
batch: batch-3b
requirements: [R4, R7, R12]
---

# Batch 3b Workspace Verifier

## Decision

Add runner-agnostic workspace and verifier execution primitives inside `packages/gates` instead of adding runner, DB, API, or UI integration.

## Counterfactual

The alternative was to wait for B4 runner adapters before introducing the workspace lifecycle. That would couple path enforcement and verifier execution to runner implementation details.

## Reasoning

The approved B3b scope requires a package-level safety slice: isolated workspace copy, baseline snapshotting, changed-file classification, protected/outside path failure, no-shell verifier execution, timeout/log capture, and cleanup. Keeping this in `packages/gates` gives B4 a deterministic API to compose without crossing the runner adapter boundary early.

## Scope Guard

No Kloo/generic runner adapter, SQLite attempt persistence, API route, Angular UI, report export, Cards Gate 5/6, or Cloudflare behavior was added.

## Autonomous Decisions

- Used SHA-256 content hashes for workspace file snapshots because they are deterministic and available in Node core.
- Used first-byte log excerpts with a configurable byte limit for deterministic verifier output capture.
- Preserved symlink targets as snapshot entries rather than following them.
