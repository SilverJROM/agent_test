# Batch 6 Scenarios

## TS-B6-001 Report Exports

Persisted result history can be exported as deterministic markdown, CSV, and JSON.

Acceptance:
- Exports accept existing core runs, attempts, models, gates, and runners.
- Runs are ordered stably.
- Attempts are grouped by run and ordered by attempt number.
- CSV fields are escaped correctly.
- Export content includes status, model, runner, gate, attempts, durations, token/cost fields, errors, and artifact paths when available.

Coverage:
- `corepack pnpm --filter @agent-test/report run test`.

## TS-B6-002 Strengthened Doctor

Local diagnostics catch missing install/runtime configuration before startup.

Acceptance:
- Checks Node, Corepack, pnpm availability.
- Loads `.env` diagnostics without printing secrets.
- Validates `AGENT_TEST_LOCAL_PASSWORD` and `AGENT_TEST_AUTH_SECRET`.
- Validates data/results/workspace/DB parent paths are writable or creatable.
- Validates `better-sqlite3` runtime can load.
- Reports optional Kloo command as PASS/WARN unless `AGENT_TEST_REQUIRE_KLOO=true`.

Coverage:
- `corepack pnpm run doctor`.

## TS-B6-003 Deterministic Local Smoke

A friend can run one command after install to validate the local app path without real providers.

Acceptance:
- Creates temp SQLite DB and isolated temp runtime roots.
- Seeds generic CLI runner, local model, and deterministic gate metadata.
- Authenticates through the API app.
- Executes a deterministic generic CLI run without Kloo/OpenRouter/network provider calls.
- Reads persisted run/attempt history.
- Exports markdown, CSV, and JSON reports.
- Asserts artifact presence and workspace cleanup.
- Cleans up temp files.

Coverage:
- `corepack pnpm run smoke:local`.

## TS-B6-004 Friend-Friendly Docs

README/docs describe the actual v1 app and closeout commands.

Acceptance:
- Documents actual app structure.
- Documents quickstart, `.env`, auth, LAN binding, roster config, validation commands, smoke, doctor, and report exports.
- States local-only v1 and future Cloudflare boundary.

Coverage:
- `README.md`.
- `docs/reporting.md`.

## TS-B6-005 Scope Boundaries

B6 does not expand runtime scope.

Acceptance:
- No real provider/Kloo execution in smoke.
- No new gate packs.
- No UI redesign.
- No Cloudflare deploy or Worker/D1 implementation.

Coverage:
- Code review of touched files.
