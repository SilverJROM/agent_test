# Batch 5b Test Report

## Commands

- PASS: `corepack pnpm --filter @agent-test/web run test`
  - Angular production build completed.
  - Node tests passed: 9/9.
- PASS: `corepack pnpm run build`
  - Monorepo build completed for web, api, core, db, gates, runner, and report packages.
- PASS: `corepack pnpm run test`
  - Web tests passed: 9/9.
  - Gates tests passed: 15/15.
  - Runner tests passed: 6/6.
  - DB tests passed: 2/2.
  - API tests passed: 5/5.
- PASS: `bash scripts/doctor.sh`
  - Environment ready for local-first startup.

## UI Evidence

- PASS: `projcore-run-2026-06-30-agent-test/batch-5b/screenshots/desktop-launcher-detail.png`
- PASS: `projcore-run-2026-06-30-agent-test/batch-5b/screenshots/mobile-launcher-detail.png`

Screenshot method:
- Started API and web services with isolated `/tmp/agent-test-b5b-ui` data.
- Logged in through the browser.
- Created a deterministic run and attempt through authenticated API endpoints.
- Selected the recent run row in the rendered dashboard.
- Captured desktop and mobile full-page screenshots.

## Scenario Mapping

- TS-B5B-001: covered by focused view-model tests and screenshots.
- TS-B5B-002: covered by request-shaping test, Angular build, and existing API execution tests.
- TS-B5B-003: covered by component implementation and screenshot evidence with selected run detail.
- TS-B5B-004: covered by browser screenshot flow selecting a persisted recent run and loading attempts.

## Correction 1 Evidence

- PASS: `corepack pnpm --filter @agent-test/web run test`
  - Angular production build completed.
  - Node tests passed: 9/9.
- PASS: `corepack pnpm run build`
  - Monorepo build completed for web, api, core, db, gates, runner, and report packages.
- PASS: `corepack pnpm run test`
  - Web tests passed: 9/9.
  - Gates tests passed: 15/15.
  - Runner tests passed: 6/6.
  - DB tests passed: 2/2.
  - API tests passed: 5/5.
- PASS: `bash scripts/doctor.sh`
  - Environment ready for local-first startup.
- PASS: refreshed `desktop-launcher-detail.png`.
- PASS: refreshed `mobile-launcher-detail.png`.
- PASS: browser screenshot script asserted `.detail-run-id` stays within the 390px mobile viewport.
