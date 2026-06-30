# Batch 6-c1 Changes

## Branch

`main`

## User Report

"Read /home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/dispatch/batch-6-c1.implementer.brief.md and follow its instructions. (dispatch marker: DISPATCH-batch-6-c1-implementer-699647-1782792564)"

"APPROVED-PLAN: Add reports API/UI only: use @agent-test/report in API, Angular Reports panel, focused tests/docs/artifacts. No duplicated export logic, runner/gate/provider changes, or CF deploy. Proceed with batch-6-c1."

## Root Cause

B6 added pure report exporters and local smoke coverage, but no authenticated API endpoint or dashboard surface exposed those exports to users. The Angular app could view roster, runs, and attempts, but could not generate markdown, CSV, or JSON reports.

## Code Changes

- `apps/api/package.json` and `pnpm-lock.yaml` add the `@agent-test/report` workspace dependency to the API package.
- `apps/api/src/main.ts` adds authenticated `GET /api/reports` with `format=markdown|csv|json`, repository aggregation, JSON metadata response, and unsupported-format validation.
- `apps/api/src/main.test.ts` covers auth failure, unsupported format failure, markdown success, and JSON content success.
- `apps/web/src/app/api-types.ts` and `apps/web/src/app/api-client.service.ts` add the report response contract and client call.
- `apps/web/src/app/dashboard-view-model.ts` and `.test.ts` add report format labels and byte-length formatting helpers.
- `apps/web/src/app/app.component.ts`, `.html`, and `styles.css` add the authenticated Reports panel with format selection, Generate/Refresh, loading/error/empty states, metadata, and fixed-height preview.
- `README.md` documents dashboard reports and the `/api/reports` endpoint.
- `projcore-run-2026-06-30-agent-test/batch-6-c1/*` and `decisions/2026-06-30-batch-6-c1-reports-ui.md` add batch evidence and decision artifacts.

## Commits

- `0f17f7b` [batch-6-c1] Add reports API and dashboard panel | scenarios: TS-B6C1-001, TS-B6C1-002, TS-B6C1-003

## Verification

- PASS: `corepack pnpm --filter @agent-test/api run test`
- PASS: `corepack pnpm --filter @agent-test/web run test`
- PASS: `corepack pnpm run build`
- PASS: `corepack pnpm run test`
- PASS: `corepack pnpm run doctor`
- PASS: `corepack pnpm run smoke:local`
- PASS: Playwright browser capture through local API/web dev servers:
  - `screenshots/desktop-reports-panel.png`
  - `screenshots/mobile-reports-panel.png`

## Scope Notes

- No runner, gate, provider, Kloo/model runtime, report package formatting, report export duplication, Cloudflare deployment, or new gate changes were made.
