# Batch 5c Changes

## Branch: `main`

Cut from `main` @ `d0ec8ac`.

## User Report (verbatim from brief)

"Read /home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/dispatch/batch-5c.implementer.brief.md and follow its instructions. (dispatch marker: DISPATCH-batch-5c-implementer-640795-1782789909)"

"APPROVED-PLAN for batch-5c: Plan approved. Keep B5c client-side: filter state/options, filtered model/run views, latest summaries, focused tests, responsive UI, artifacts. No backend, runner, gate, Kloo/model runtime, report export, or B6 docs changes. Proceed and emit WORKING then DONE when verified."

## Root Cause (mechanism-level)

B5c adds the client-side dashboard filtering layer: the previous Angular template rendered `data.models` and `recentRuns(data.runs)` directly, so there was no filter state, no derived option lists, and no latest-run summary path per model.

## Code Changes

- `apps/web/src/app/dashboard-view-model.ts` — Added roster/history filter state factories, derived filter option helpers, filtered model/run selectors, RAM buckets, active-filter checks, and `latestRunSummary()` so dashboard filtering remains deterministic and client-side.
- `apps/web/src/app/dashboard-view-model.test.ts` — Added focused tests for option derivation, model filtering, run filtering, and latest summary behavior.
- `apps/web/src/app/app.component.ts` — Added roster/history filter state, visible model/run getters, reset action, and latest-summary lookup for Angular binding.
- `apps/web/src/app/app.component.html` — Added compact roster and run history filter controls, filtered empty states, latest-result summary columns, and filtered run rendering while preserving selected-run detail from `data.runs`.
- `apps/web/src/styles.css` — Added responsive filter grids, model table width constraints, mobile stacked section headings, and `min-width: 0` containment so dense tables scroll without expanding the mobile page.
- `projcore-run-2026-06-30-agent-test/batch-5c/scenarios.md` — Recorded B5c acceptance scenarios and coverage mapping.
- `projcore-run-2026-06-30-agent-test/batch-5c/test-report.md` — Recorded command and screenshot evidence.
- `projcore-run-2026-06-30-agent-test/batch-5c/review.md` — Recorded self-review against B5c acceptance criteria.
- `projcore-run-2026-06-30-agent-test/batch-5c/independent-validation.md` — Recorded validator-facing evidence and scope confirmation.
- `projcore-run-2026-06-30-agent-test/batch-5c/screenshots/desktop-filters-latest-summary.png` — Captured desktop filter/latest-summary evidence.
- `projcore-run-2026-06-30-agent-test/batch-5c/screenshots/mobile-filters-latest-summary.png` — Captured mobile responsive filter/latest-summary evidence.
- `projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-5c-filters.md` — Logged the autonomous choice to keep filtering client-side and use the history gate filter as the latest-summary gate lens.

## Commits

- `[batch-5c] Add dashboard roster and history filters | scenarios: TS-B5C-001, TS-B5C-002, TS-B5C-003, TS-B5C-004`

## Standing Rules (if discovered)

- Future dense dashboard tables in Angular grid containers must set `min-width: 0` on the grid item/container because table `min-width` can otherwise expand the whole mobile page instead of staying inside the scrollable table wrapper.

## Verification

- Build: PASS (`corepack pnpm run build`)
- Type-check: PASS (covered by `corepack pnpm --filter @agent-test/web run test` and `corepack pnpm run build`)
- DEV deploy: localhost only for B5c screenshot smoke (`127.0.0.1:3315` API, `127.0.0.1:4315` web)
- Smoke verify:
  - Web UI: Login: `change-me-local-password` / Opened: `http://127.0.0.1:4315/` / Observed: provider `local` filter reduced roster to `Local Llama`, status `failed` filter reduced runs to `run-b5c-fail`, latest summary showed failed `gate-5-lucky9`, run detail showed `protected-path-edited`.

## Bug Reproductions (if bug fixes)

Not applicable. This batch is a feature slice.

## Caveats

- [PRE-EXISTING] The committed `.env` lacks `AGENT_TEST_AUTH_SECRET`, while API startup requires it. Screenshot smoke supplied `AGENT_TEST_AUTH_SECRET=change-me-to-at-least-32-characters` in the local process environment.
