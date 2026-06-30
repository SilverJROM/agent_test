# Batch 5a Changes

## User Report Verbatim

Read `/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/dispatch/batch-5a.implementer.brief.md` and follow its instructions. (dispatch marker: DISPATCH-batch-5a-implementer-516492-1782785927)

APPROVED-PLAN for batch-5a: proceed with the proposed Angular standalone dashboard shell. Scope is auth/status/login/logout, persisted API base, summary counts, metadata lists for models/runners/gates/recent runs, build/test/artifacts. Do not add run launcher, advanced filters, reports, or backend route changes.

## Root Cause Mechanism

`apps/web` was still a TypeScript placeholder that only logged a scaffold message. `scripts/start.sh` already starts `@agent-test/web` beside `@agent-test/api`, but the web package did not serve a browser UI, did not authenticate against the API, and did not render metadata from the existing `/api/auth/*`, `/api/models`, `/api/runners`, `/api/gates`, and `/api/runs` endpoints.

The API also has no CORS middleware, so the local Angular dev server needs a same-origin `/api` proxy for normal browser use while still allowing a persisted full API base URL for LAN or separately proxied setups.

## Code Changes

- `apps/web/package.json`: replaces placeholder TypeScript scripts with Angular serve/build/test scripts and pins Angular 19.2.14 plus TypeScript 5.8.3 to stay compatible with the current monorepo compiler range.
- `apps/web/angular.json`: adds the Angular application build and serve targets, including the dev proxy config.
- `apps/web/proxy.conf.cjs`: proxies same-origin `/api` browser calls to the local API using `AGENT_TEST_BIND_HOST` and `AGENT_TEST_API_PORT`.
- `apps/web/tsconfig.json`, `tsconfig.app.json`, `tsconfig.test.json`: add Angular browser compiler settings and focused Node test compilation.
- `apps/web/src/index.html`, `src/main.ts`, `src/styles.css`: bootstrap the standalone Angular app and provide the operational dashboard styling.
- `apps/web/src/app/api-client.service.ts`: centralizes browser `fetch` calls with cookie credentials and JSON error handling.
- `apps/web/src/app/api-base.ts`: normalizes and persists API base settings for same-origin, localhost, and LAN-style values.
- `apps/web/src/app/api-types.ts`: mirrors the API response shapes needed by the read-only dashboard.
- `apps/web/src/app/dashboard-view-model.ts`: provides count, recent-run, status, and duration helpers used by the dashboard and tests.
- `apps/web/src/app/app.component.ts`, `app.component.html`: implements auth status, login, logout, refresh, loading/error/empty states, summary counts, and read-only metadata lists.
- `apps/web/src/app/*.test.ts`: adds focused frontend tests for API base behavior and dashboard display helpers.
- `pnpm-lock.yaml`: records Angular and build-tool dependency resolution.
- `projcore-run-2026-06-30-agent-test/batch-5a/screenshots/*`: stores desktop and mobile authenticated dashboard evidence.

## Scope Guard

No run launcher, result drilldown, advanced filters, report exports, backend route contracts, Kloo/model runtime behavior, or Cloudflare deployment implementation were added.

