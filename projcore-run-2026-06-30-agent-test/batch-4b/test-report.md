# Batch 4b Test Report

## Targeted Verification

- PASS: `corepack pnpm --filter @agent-test/api run build`
  - API TypeScript build completed.
- PASS: `corepack pnpm --filter @agent-test/api run test`
  - 5 API tests passed.
  - New coverage includes protected run execution, deterministic generic CLI pass, persisted run/attempt fields, workspace cleanup, bounded log excerpts, and failed-attempt retry cap.

## Full Verification

- PASS: `corepack pnpm run build`
  - All workspace build scripts completed.
- PASS: `corepack pnpm run test`
  - Workspace tests completed successfully.
  - API package: 5/5 pass.
  - Gates package: 15/15 pass.
  - Runner package: 6/6 pass.
  - DB package: 2/2 pass.
- PASS: `bash scripts/doctor.sh`
  - Node v20.20.1.
  - Corepack 0.34.6.
  - `corepack pnpm` available.
  - `.env` found.
  - Environment ready for local-first startup.

## Scenario Coverage

- TS-4B-001: PASS via API test `health and auth status are public while metadata routes require auth`.
- TS-4B-002: PASS via API test `authenticated run execution launches deterministic generic CLI and persists passed attempt history`.
- TS-4B-003: PASS via assertion that persisted attempt artifact path contains `prompt.md`.
- TS-4B-004: PASS via assertions over persisted passed attempt command, exit code, duration, verifier result, changed files, protected/outside edits, log excerpt, artifact path, and timestamps.
- TS-4B-005: PASS via API test `run execution retries failures only up to the gate manifest maxAttempts`.
- TS-4B-006: PASS by code review: route delegates to `executeRun`, which composes repositories, gates, and runner packages.
