# Batch 6-c1 Test Report

## Commands

- PASS: `corepack pnpm --filter @agent-test/api run test`
  - API build completed.
  - Node tests passed: 6/6.
  - New coverage: report route auth failure, unsupported format, markdown success, JSON content success.
- PASS: `corepack pnpm --filter @agent-test/web run test`
  - Angular production build completed.
  - Web tests passed: 14/14.
  - New coverage: report format labels and byte-length helper output.
- PASS: `corepack pnpm run build`
  - Monorepo build completed for web, api, core, db, gates, runner, and report packages.
- PASS: `corepack pnpm run test`
  - Web tests passed: 14/14.
  - Gates tests passed: 15/15.
  - Runner tests passed: 6/6.
  - DB tests passed: 2/2.
  - Report tests passed: 4/4.
  - API tests passed: 6/6.
- PASS: `corepack pnpm run doctor`
  - Node/Corepack/pnpm checks passed.
  - `.env` found.
  - Auth password and 32-character auth secret checks passed.
  - Runtime directories and SQLite runtime checks passed.
  - Optional Kloo command reported as present in this environment.
- PASS: `corepack pnpm run smoke:local`
  - Built the repo.
  - Authenticated through the in-process API.
  - Executed deterministic generic CLI smoke run.
  - Verified persisted run/attempt history, report exports, artifact presence, and workspace cleanup.
- PASS: Playwright browser evidence against local dev servers.
  - API: `127.0.0.1:3317` with temp SQLite DB and seeded roster.
  - Web: `127.0.0.1:4317` with proxy to temp API.
  - Flow: login, generate markdown report, wait for preview, capture desktop and mobile screenshots.

## Notes

- No real provider, Kloo, OpenRouter, llama.cpp, remote model, Cloudflare, or network-provider call was used for validation.
