# Decision: Batch 5b Run Launcher UI State

Date: 2026-06-30

## Decision

Keep run-launcher validation, request shaping, active model/gate filtering, verifier summaries, and selected-run lookup in `dashboard-view-model.ts`, with `AppComponent` handling only async orchestration and UI state.

## Rationale

The existing B5a dashboard already used small view-model helpers for count, duration, recent-run, and status display behavior. Extending that pattern keeps launcher behavior deterministic and testable without adding an Angular testing harness or changing backend contracts.

## Additional Calls

- Upsert the returned run into local dashboard state after successful execution so the selected detail panel can render even if the history refresh is delayed.
- Capture UI evidence with a deterministic persisted run/attempt created through authenticated API endpoints, keeping screenshot proof stable while runtime execution remains covered by API tests.

## Scope

No backend contracts, runner behavior, gate behavior, report exports, or roster/history filters were changed.
