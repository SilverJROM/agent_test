# Batch 5 UI Split

## Decision

Split the broad B5 Angular UI work into three atomic batches:

- B5a: Angular authenticated dashboard shell with metadata lists.
- B5b: Run launcher and result detail views backed by `POST /api/runs/execute`.
- B5c: Roster/history filters and latest pass/fail summaries.

## Why

The web app is currently a placeholder. Converting it to Angular, adding API/session wiring, building launch controls, and adding result filters in one batch would cross too many concerns for a single verification gate.

## Counterfactual

Keeping B5 as one batch would increase the chance of a large frontend diff with shallow tests and harder correction loops.

## Consequences

- B5a proves Angular build/runtime and read-only metadata UX first.
- B5b adds execution behavior only after the UI foundation is stable.
- B5c adds higher-level filtering and pass/fail summaries after run data is visible.
