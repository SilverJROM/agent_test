# Batch 5b Changes

## User Report Verbatim

Read /home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/dispatch/batch-5b.implementer.brief.md and follow its instructions. (dispatch marker: DISPATCH-batch-5b-implementer-572900-1782787817)

APPROVED-PLAN for batch-5b: Plan approved. Keep B5b to frontend API client/types, launcher state, selected-run attempt detail, focused tests, and B5b artifacts. Do not change backend contracts, runners, gates, B5a artifacts, filters, reports, or Kloo/model runtime behavior. Proceed with implementation and emit WORKING then DONE when build/test/artifacts are complete.

## Root Cause Mechanism

B5a delivered the authenticated dashboard shell and metadata/history tables, but the web client had no typed execution API methods, no launcher state, and no selected-run detail state. The backend already exposed the required authenticated boundary, so the missing mechanism was entirely frontend orchestration:

- Shape a valid `POST /api/runs/execute` body from UI controls.
- Refresh and select the returned run without invoking runners from the browser.
- Hydrate persisted attempt rows when a recent run is selected.
- Render concise run and attempt detail from API response fields.

## Code Changes

- `apps/web/src/app/api-types.ts`: added run settings, execution request/response, full run metadata, and `RunAttempt` fields matching the existing API payloads.
- `apps/web/src/app/api-client.service.ts`: added `executeRun()` for `POST /api/runs/execute` and `runAttempts()` for `GET /api/runs/:runId/attempts`, preserving cookie credentials and JSON error handling.
- `apps/web/src/app/dashboard-view-model.ts`: added active model/gate filtering, launcher selection sync, disabled/validation reason helpers, execution request shaping, selected-run lookup, file counts, concise text, and verifier summary parsing.
- `apps/web/src/app/app.component.ts`: added launcher state, execution state, selected run/attempt state, execute flow, persisted attempt loading, logout cleanup, and returned-run upsert after successful execution.
- `apps/web/src/app/app.component.html`: added the dense run launcher, selectable recent-run rows, run detail grid, and attempt detail table.
- `apps/web/src/app/dashboard-view-model.test.ts`: added focused tests for active defaults, launcher validation, request payload shaping, and verifier summaries.
- `apps/web/src/styles.css`: added compact launcher, selectable-row, detail-grid, attempt-table, select, and checkbox styling with responsive mobile behavior.
- `projcore-run-2026-06-30-agent-test/batch-5b/screenshots/*`: added desktop and mobile authenticated launcher-detail screenshots.

## Scope Guard

No backend route contracts, runners, gates, Kloo/model runtime behavior, roster/history filters, report exports, or B5a artifact files were changed.

## Correction 1

User report:

Read /home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/dispatch/batch-5b-c1.implementer.brief.md and follow its instructions. (dispatch marker: DISPATCH-batch-5b-c1-implementer-603313-1782788811)

Approved plan:

APPROVED-PLAN for batch-5b-c1: Plan approved. Fix only the mobile run-detail heading/id overflow, refresh screenshots, rerun required checks, update B5b evidence, and emit DONE.

Mechanism:

The generic `.section-heading` flex row kept `Run detail` and the selected run id on one horizontal line. On the 390px mobile screenshot, the right-aligned run id exceeded the available width and clipped at the right edge.

Code changes:

- `apps/web/src/app/app.component.html`: added targeted `detail-heading` and `detail-run-id` classes to the run detail section heading only.
- `apps/web/src/styles.css`: preserved desktop two-sided heading layout, allowed the run id to wrap, and stacked it under the heading on mobile.
- `projcore-run-2026-06-30-agent-test/batch-5b/screenshots/*`: refreshed desktop and mobile evidence after the visual fix.
