# Batch 4b Changes

## User Report

"Batch-4b: Persisted run lifecycle and attempt tracking"

## Root Cause

The API could persist metadata records, the DB already stored run and attempt history, gates could manage isolated workspaces, and runner adapters could execute commands, but no API-local orchestration service connected those boundaries into a single local run lifecycle.

## Code Changes

- `apps/api/src/run-execution.ts` - Added the orchestration service that resolves model/runner/gate records, loads the matching gate manifest, creates a run, creates isolated workspaces per attempt, writes prompt artifacts, invokes the configured runner adapter, finalizes verifier/path checks, cleans workspaces unless kept, and persists run/attempt results.
- `apps/api/src/main.ts` - Added authenticated `POST /api/runs/execute`, a request schema, and execution path configuration for local workspace/result directories.
- `apps/api/src/main.test.ts` - Added API tests for auth protection, deterministic generic CLI passing execution, persisted attempt fields, workspace cleanup, bounded logs, and manifest `maxAttempts` enforcement on failures.
- `apps/api/package.json` - Added workspace dependencies on `@agent-test/gates` and `@agent-test/runner` so the API composes reusable package boundaries.
- `pnpm-lock.yaml` - Refreshed workspace links for the new API package dependencies.
- `projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-4b-local-run-artifacts.md` - Recorded the local artifact/workspace layout decision.

## Verification

- PASS: `corepack pnpm --filter @agent-test/api run build`
- PASS: `corepack pnpm --filter @agent-test/api run test`
- PASS: `corepack pnpm run build`
- PASS: `corepack pnpm run test`
- PASS: `bash scripts/doctor.sh`

## Autonomous Decisions

- Local run prompt artifacts are persisted under the configured artifact root while disposable gate workspaces are created under the configured workspace root.
