# Batch 6 Changes

## Branch: `main`

Cut from `main` @ `ef8a16b`.

## User Report (verbatim from brief)

"Read /home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/dispatch/batch-6.implementer.brief.md and follow its instructions. (dispatch marker: DISPATCH-batch-6-implementer-675299-1782791435)"

"APPROVED-PLAN: Implement report exports/tests, strengthened doctor, deterministic in-process smoke, README/docs, and B6 artifacts only. No real provider/Kloo calls, no new gates, no UI redesign, no CF deploy. Proceed with batch-6."

## Root Cause (mechanism-level)

B6 closes the local-first v1 operational path: report generation was a placeholder, doctor did not validate runtime configuration, README still described placeholders, and there was no friend-runnable deterministic smoke proving auth, generic execution, persisted results, report export, artifacts, and workspace cleanup.

## Code Changes

- `packages/report/src/index.ts` — Replaced placeholder `ReportLine` with pure markdown, CSV, JSON, and structured report helpers over existing core records so result history can be exported deterministically.
- `packages/report/src/index.test.ts` — Added focused tests for markdown summaries, CSV escaping/stable ordering, JSON totals/resolved names, and attempt grouping.
- `packages/report/package.json` — Added `@agent-test/core` workspace dependency and a Node test command for compiled report tests.
- `scripts/doctor.sh` — Added safe `.env` diagnostics, auth secret checks, writable runtime path checks, SQLite runtime load check, and optional Kloo command reporting.
- `scripts/smoke-local.mjs` — Added deterministic in-process smoke that authenticates through the API, executes a generic CLI run with `process.execPath`, verifies persisted records/artifacts/workspace cleanup, exports reports, and removes temp files.
- `package.json` — Added `smoke:local` root script.
- `pnpm-lock.yaml` — Updated workspace dependency graph for `@agent-test/report`.
- `README.md` — Replaced placeholder scaffold documentation with actual quickstart, environment, app structure, config, validation, smoke, report, and local-v1 boundary docs.
- `docs/reporting.md` — Added concise report helper usage.
- `projcore-run-2026-06-30-agent-test/batch-6/*` — Added B6 scenarios, review, test report, screenshot note, independent validation placeholder, and changes artifact.
- `projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-6-closeout.md` — Logged the closeout decision to keep reports pure and smoke in-process/local.

## Commits

- `e547438` [batch-6] Add reports, diagnostics, docs, and local smoke | scenarios: TS-B6-001, TS-B6-002, TS-B6-003, TS-B6-004, TS-B6-005

## Standing Rules (if discovered)

- Future local smoke scripts should import built packages after `corepack pnpm run build` so they validate compiled user-facing code rather than TypeScript sources.

## Verification

- Build: PASS (`corepack pnpm run build`)
- Type-check: PASS (covered by `corepack pnpm --filter @agent-test/report run test`, `corepack pnpm run build`, and `corepack pnpm run test`)
- DEV deploy: localhost/in-process only for B6 smoke; no deploy.
- Smoke verify:
  - CLI: Command: `corepack pnpm run smoke:local` / Exit code: `0` / Output asserts: `[agent_test][smoke] PASS: authenticated generic run persisted, exported, and cleaned up`

Additional verification:
- PASS: `corepack pnpm --filter @agent-test/report run test`
- PASS: `corepack pnpm run test`
- PASS: `corepack pnpm run doctor`

## Bug Reproductions (if bug fixes)

Not applicable. This batch is a closeout feature slice.

## Caveats

- [PRE-EXISTING] The ignored local `.env` in this workspace was missing `AGENT_TEST_AUTH_SECRET`; `.env.example` already documented it. I added the placeholder value to the ignored local `.env` so `corepack pnpm run doctor` can validate this workspace exactly.
