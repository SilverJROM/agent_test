# Batch 6 Test Report

## Commands

- PASS: `corepack pnpm --filter @agent-test/report run test`
  - Report package build completed.
  - Node tests passed: 4/4.
- PASS: `corepack pnpm run build`
  - Monorepo build completed for web, api, core, db, gates, runner, and report packages.
- PASS: `corepack pnpm run test`
  - Web tests passed: 13/13.
  - Gates tests passed: 15/15.
  - Runner tests passed: 6/6.
  - DB tests passed: 2/2.
  - Report tests passed: 4/4.
  - API tests passed: 5/5.
- PASS: `corepack pnpm run doctor`
  - Node/Corepack/pnpm checks passed.
  - `.env` found.
  - Local auth password and 32-character auth secret checks passed.
  - Runtime directories and SQLite runtime checks passed.
  - Optional Kloo command reported as present in this environment.
- PASS: `corepack pnpm run smoke:local`
  - Built the repo.
  - Authenticated through the in-process API.
  - Executed deterministic generic CLI smoke run.
  - Verified persisted run/attempt history.
  - Exported markdown/CSV/JSON report strings.
  - Verified artifact presence and workspace cleanup.
  - Removed temp runtime files.

## Notes

- `corepack pnpm run doctor` required the ignored local `.env` to include `AGENT_TEST_AUTH_SECRET`; `.env.example` already documents this value.
- Smoke validation uses `process.execPath` as the generic CLI runner command and does not call Kloo, OpenRouter, llama.cpp, remote models, or network providers.
