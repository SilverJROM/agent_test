# Batch 5a Independent Validation

Validator: Opus (2-agent topology, validator=opus). Effort tier accepted as PROJCORE-PROPOSED **high** (Angular conversion + auth/API browser integration). No counter-proposal.

## Verdict: PASS — REPRO-CLEARED-ON-LOCAL

Requirements R1, R3, R9, R10, R11, R12 satisfied for the authenticated dashboard-shell scope of B5a.

## Independent Command Evidence (re-run by validator)

- PASS: `corepack pnpm --filter @agent-test/web run test` — Angular prod build + 6/6 web unit tests (api-base + dashboard-view-model).
- PASS: `corepack pnpm run build` — all 6 packages build; `apps/web` Angular production bundle 223.42 kB raw / 63.75 kB transfer (well under the 1 MB budget).
- PASS: `corepack pnpm run test` — gates 15/15, runner 6/6, web 6/6, db 2/2, api 5/5; zero failures.
- PASS: `bash scripts/doctor.sh` — environment ready.

## Acceptance Criteria — Evidence

- **Real Angular app, not placeholder (R1/R9):** standalone `bootstrapApplication(AppComponent)` (`src/main.ts`), `angular.json` with `@angular-devkit/build-angular:application` builder + dev-server, real `@angular/*` 19.2.14 deps. Production build succeeds.
- **Local startup env (R10):** `package.json` dev script binds `--host ${AGENT_TEST_BIND_HOST:-127.0.0.1} --port ${AGENT_TEST_WEB_PORT:-4200}`; `proxy.conf.cjs` targets `AGENT_TEST_API_PROXY_TARGET`/`AGENT_TEST_API_PORT` and rewrites `0.0.0.0`→`127.0.0.1` for the proxy target.
- **Auth status/login/logout + persisted API base (R11):** `AppComponent` implements `checkStatus`/`login`/`logout`; API base persisted to `localStorage` via `api-base.ts` (`normalizeApiBase` handles empty/LAN/trailing-slash; unit-tested).
- **Summary counts + metadata lists + states (R3/R9):** template renders model/runner/gate/recent-run tables with summary metric grid; `*ngIf` loading (`Loading dashboard data...`), empty (`No models/runners/gates/runs...`), and error (`alert`) states present. `dashboard-view-model.ts` provides counts, newest-first `recentRuns` cap, `statusClass`, `formatDuration` (unit-tested).
- **UI only calls API, no shell/Kloo/model/launcher (R12):** `grep -rniE 'child_process|spawn|exec|kloo|openrouter|lm.?studio|llama|/runs/execute|launch'` over `apps/web/src` → NONE. `api-client.service.ts` calls only `/auth/status|login|logout`, `/models`, `/runners`, `/gates`, `/runs` via `fetch` with `credentials: include`. No B5b run-launcher behavior.
- **Screenshots readable, no overlap:** `dashboard-authenticated.png` (desktop) and `dashboard-authenticated-mobile.png` (mobile) both render cleanly — desktop two-column runners/gates, mobile single-column stacked, no element overlap; auth pill + logout + empty-runs state visible.

## Independent Live Smoke (through the web origin)

Started API (`apps/api/dist/main.js`, temp DB) + `ng serve` (proxy) on isolated ports; all traffic via the **web origin** (proxy → API). Asserted OUTCOMES, then tore down both servers and deleted all temp files (kept outside the repo; repo confirmed clean):

| Step | Result |
|------|--------|
| `GET /api/auth/status` pre-login | `{"authenticated":false}` |
| `GET /api/models` unauth | HTTP 401 |
| login wrong password | HTTP 401 |
| login correct password | `{"authenticated":true}` + session cookie |
| `GET /api/auth/status` post-login | `{"authenticated":true}` |
| create runner + model, `GET /api/models` | 201/201, model returned through proxy |
| logout → `GET /api/models` | logout 200, models 401 |

Confirms the proxy forwards cookies/`changeOrigin`, and the full auth lifecycle works browser-origin → API.

## Scope & Policy

- Diff scope: `apps/web/*` (Angular app), `apps/web/{package.json,tsconfig.json}`, `src/main.ts`, `pnpm-lock.yaml` (Angular deps), + B5a projcore artifacts. No backend route/DB changes; no B5b launcher/filters/reports.
- Policy scan: PASS. No banned work-postponement marker patterns in B5a sources; the only earlier match was the literal HTML API input attribute.

## Autonomous Decisions

Autonomous decisions: none (validator).
