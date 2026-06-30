# Batch 5b Independent Validation

## Validation Summary

PASS. The rendered authenticated dashboard shows the run launcher, selectable recent runs, and selected-run attempt detail on desktop and mobile. Deterministic tests cover launcher validation/request behavior and verifier summary formatting.

## Evidence

- Desktop screenshot: `projcore-run-2026-06-30-agent-test/batch-5b/screenshots/desktop-launcher-detail.png`
- Mobile screenshot: `projcore-run-2026-06-30-agent-test/batch-5b/screenshots/mobile-launcher-detail.png`
- Required command evidence is recorded in `test-report.md`.

## Q0 Acceptance Mapping

- R7 Run Execution And Verification: PASS. The launcher calls the API execution boundary with typed settings; existing API tests verify deterministic run execution and persisted attempts.
- R8 Persistent Results Memory: PASS. Selecting a recent run loads attempts from persisted API history and displays file counts, verifier summary, logs, errors, and artifact path.
- R9 Web UI: PASS. The authenticated Angular dashboard now includes launcher and result detail views in a dense responsive layout.
- R12 Future Cloudflare Portability: PASS. Browser code remains API-only and local-first; no shell/runtime coupling was added to the frontend.

## Lifecycle Policy

Lifecycle is pre-live with postponement policy OFF. No banned work-postponement marker patterns or dead-code shims were introduced.

## Correction 1 Validation

PASS. The mobile run-detail heading no longer clips the selected run id. The refreshed mobile screenshot shows the id on its own line under `Run detail`; the desktop screenshot keeps the id aligned on the right side of the heading. Required commands passed after the fix.

---

## Independent Validator Section (opus, 2-agent topology) — 2026-06-30

Verdict: **REPRO-CLEARED-ON-LOCAL**. B5b validated independently against the brief; verifier ≠ fixer (no application code edited).

### Acceptance criteria (all PASS)

- **Active model/gate dropdowns** — `app.component.html:82-103` binds the launcher selects to `activeModels(data)` / `activeGates(data)`; `dashboard-view-model.ts:32-36` filters on `.active`. Confirmed visually in both screenshots (Codex 5.5 / Gate 0 Smoke, "1 active models · 1 active gates").
- **Optional settings → `maxAttempts` / `runnerTimeoutMs` / `keepWorkspace`** — `buildExecuteRunRequest` (`dashboard-view-model.ts:111-123`) emits only the set keys and omits `settings` entirely when none are provided; positive-integer validation in `launcherValidationMessage:87-92`. Unit test `validates launcher state and builds execution request settings` covers this.
- **Uses `ApiClientService.executeRun()`, no shell-out / runtime** — `app.component.ts:142` is the only execution path; `api-client.service.ts:53-58` posts to `/api/runs/execute` via `fetch`. No child_process / runner / model-runtime import anywhere in `apps/web`.
- **Success response selects returned run + shows detail/attempts** — `app.component.ts:142-146` upserts the returned run, sets `selectedRunId`, and seeds `selectedAttempts` from the response. Detail + attempt table render in `app.component.html:288-355`.
- **Selecting a persisted recent run loads attempts via `/api/runs/:runId/attempts`** — `selectRun` (`app.component.ts:154-166`) → `runAttempts` (`api-client.service.ts:60-63`, `encodeURIComponent`). Backend route exists at `apps/api/src/main.ts:147-149`. Contract shape `{ run, attempts }` confirmed against `RunExecutionResponse` (`run-execution.ts:44-46`).
- **Screenshots acceptable; mobile run-id not clipped** — verified by viewing both PNGs. Mobile heading stacks the id (`run-b5b-screenshot`) on its own line; CSS fix `overflow-wrap: anywhere` + mobile `flex-direction: column` (`styles.css`). No clipping.

### Independent command evidence (re-run by validator)

- `corepack pnpm --filter @agent-test/web run test` → **9/9 pass**, 0 fail.
- `corepack pnpm run build` → **PASS** (web prod bundle + all 7 packages, exit 0).
- `corepack pnpm run test` → **PASS** (api 5/5 incl. run-execution + attempts; all packages, exit 0).
- `bash scripts/doctor.sh` → **PASS** ("environment ready for local-first startup", exit 0).

### Scope-creep inspection (clean)

- `git diff --name-only HEAD` (non-artifact) = only the 7 `apps/web` files. No backend route/contract changes, no runner/gate/Kloo/model-runtime changes.
- No B5a artifact changes except `callbacks.md` / `progress.md` history.
- No advanced filters/reports from B5c/B6.

### Work-postponement markers (clean)

Policy scan over touched source plus B5b `.md` artifacts found only legitimate HTML `placeholder=` attributes. No banned work-postponement markers; consistent with pre-live policy OFF.
