# Batch 5c Test Report

## Commands

- PASS: `corepack pnpm --filter @agent-test/web run test`
  - Angular production build completed.
  - Node tests passed: 13/13.
- PASS: `corepack pnpm run build`
  - Monorepo build completed for web, api, core, db, gates, runner, and report packages.
- PASS: `corepack pnpm run test`
  - Web tests passed: 13/13.
  - Gates tests passed: 15/15.
  - Runner tests passed: 6/6.
  - DB tests passed: 2/2.
  - API tests passed: 5/5.
- PASS: `bash scripts/doctor.sh`
  - Environment ready for local-first startup.

## UI Evidence

- PASS: `projcore-run-2026-06-30-agent-test/batch-5c/screenshots/desktop-filters-latest-summary.png`
- PASS: `projcore-run-2026-06-30-agent-test/batch-5c/screenshots/mobile-filters-latest-summary.png`

Screenshot method:
- Started API on `127.0.0.1:3315` and web on `127.0.0.1:4315` with isolated `/tmp/agent-test-b5c-ui` data.
- Logged in through the Angular app.
- Seeded two models, two gates, one passed run, one failed run, and a failed attempt through authenticated API endpoints.
- Applied provider `local` and run status `failed` filters.
- Selected `run-b5c-fail` and verified detail showed `protected-path-edited`.
- Captured desktop and mobile full-page screenshots.
- Asserted mobile section headings and filter controls stayed within the viewport while tables remained horizontally scrollable.

## Scenario Mapping

- TS-B5C-001: covered by filter option derivation tests and desktop screenshot.
- TS-B5C-002: covered by model filtering/latest summary tests and desktop screenshot.
- TS-B5C-003: covered by run filtering tests and selected-run detail screenshot.
- TS-B5C-004: covered by responsive CSS, mobile screenshot, and mobile viewport assertion.
