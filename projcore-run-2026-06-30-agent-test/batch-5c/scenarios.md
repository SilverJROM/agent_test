# Batch 5c Scenarios

## TS-B5C-001 Roster Filter Options

Authenticated dashboard users can filter the model roster by provider, runner, cost tier, RAM bucket, capability, and latest result status.

Acceptance:
- Filter option lists are derived from loaded dashboard data.
- Filters are client-side and do not call shell/runtime/model APIs.
- Clear filters resets roster and history filters.

Coverage:
- `dashboard-view-model.test.ts`: derives dashboard filter options from loaded models and runs.
- Browser screenshot: `screenshots/desktop-filters-latest-summary.png`.

## TS-B5C-002 Filtered Model Roster And Latest Summary

Authenticated dashboard users can see filtered model rows with the latest result summary per model.

Acceptance:
- Model rows show latest status, gate id, duration, and created time.
- When a gate history filter is selected, latest summaries use that gate; otherwise they use the latest run across gates.
- Models with no matching latest run display `-` summary fields.

Coverage:
- `dashboard-view-model.test.ts`: filters model roster by metadata and latest result status.
- `dashboard-view-model.test.ts`: summarizes the latest run by model and optional gate.
- Browser screenshot: `screenshots/desktop-filters-latest-summary.png`.

## TS-B5C-003 Filtered Run History

Authenticated dashboard users can filter recent run history by model, gate, and status.

Acceptance:
- Runs are filtered before recent-run ordering and display cap.
- Empty filtered history displays an explicit no-match state.
- Selecting a filtered run keeps the detail panel usable.

Coverage:
- `dashboard-view-model.test.ts`: filters run history before applying recent-run ordering and cap.
- Browser screenshots: `screenshots/desktop-filters-latest-summary.png`, `screenshots/mobile-filters-latest-summary.png`.

## TS-B5C-004 Responsive Operational UI

The dashboard remains dense, responsive, and operational after filters and latest-summary columns are added.

Acceptance:
- Controls stack on mobile.
- Table overflow is contained to scrollable table regions.
- Section headings and filter controls do not clip on mobile.

Coverage:
- `corepack pnpm --filter @agent-test/web run test`.
- Browser screenshot smoke asserted mobile section headings and filter controls stayed within viewport.
- Browser screenshot: `screenshots/mobile-filters-latest-summary.png`.
