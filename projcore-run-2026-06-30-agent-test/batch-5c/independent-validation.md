# Batch 5c Independent Validation

## Implementer Evidence For Validator

- Targeted web test: PASS, `corepack pnpm --filter @agent-test/web run test`.
- Full build: PASS, `corepack pnpm run build`.
- Full test: PASS, `corepack pnpm run test`.
- Doctor: PASS, `bash scripts/doctor.sh`.
- Desktop screenshot: `projcore-run-2026-06-30-agent-test/batch-5c/screenshots/desktop-filters-latest-summary.png`.
- Mobile screenshot: `projcore-run-2026-06-30-agent-test/batch-5c/screenshots/mobile-filters-latest-summary.png`.

## Validation Notes

- The desktop screenshot shows the roster filtered to `local`, latest failed summary fields, run history filtered to failed, and selected failed run detail.
- The mobile screenshot shows stacked controls and section headings. Dense tables are contained in scrollable regions.
- The browser smoke asserted `.section-heading`, filter controls, detail grid, and app shell widths stayed inside a 390px viewport.

## Scope Confirmation

No backend contracts, runner adapters, gate packs, report exports, Kloo/model runtime behavior, or B6 documentation were changed.

## Independent Validator Evidence (validator, 2026-06-30)

Validated at HEAD `a5d21a1`. Re-ran all four independent checks from a clean tree — all PASS:

- `corepack pnpm --filter @agent-test/web run test` → PASS (13/13; includes new filter-option, roster-filter, history-filter, and latest-summary tests).
- `corepack pnpm run build` → PASS (web prod bundle + all 7 packages built; styles 5.08 kB).
- `corepack pnpm run test` → PASS (web view-model + api suites green).
- `bash scripts/doctor.sh` → PASS (exit 0, environment ready).

Acceptance criteria confirmed against source (`dashboard-view-model.ts`, `app.component.ts/.html`, `styles.css`):

- Roster filters present for provider, runner, cost tier, RAM bucket, capability, and latest result status (`RosterFilters` + `filteredModels`, six `<select>`s).
- Run history filters present for model, gate, and status (`HistoryFilters` + `filteredRuns`).
- Clear/reset action wired (`resetFilters()` + "Clear filters" button, disabled when no filters active).
- Filter options derived from loaded data via `dashboardFilterOptions` (unique-sorted, empty values dropped, labeled RAM buckets / "No runs").
- Model table latest result summary surfaces status, gate, duration, and created columns via `latestRunSummary`/`modelLatestSummary` (gate-scoped to the history gate filter, consistently applied to options, filtering, and display).
- Filtered run history rows stay selectable; selected-run detail reads from `data.runs` by id, so the detail panel stays stable even when a filter hides the selected row.
- Empty states render for "No models match the selected filters." and "No runs match the selected filters.", distinct from the unconfigured empty states.

Screenshots reviewed:

- Desktop (`desktop-filters-latest-summary.png`): roster filtered to provider=local (1 of 2), all four latest-result columns populated, history filtered to status=failed, run detail + failed attempt row stable.
- Mobile (`mobile-filters-latest-summary.png`, 390px): filter grids and section headings collapse to single column and fit; dense tables overflow only inside their `.table-wrap` scroll regions, app shell stays within viewport.

Scope: changes are frontend-only under `apps/web` plus run artifacts; diffstat shows no backend migrations/routes, runner/gate/Kloo/model runtime, report-export, or B6 doc changes.

Policy scan: clean across touched source and B5c artifacts; pre-live work-postponement policy satisfied.

Verdict: REPRO-CLEARED-ON-LOCAL.
