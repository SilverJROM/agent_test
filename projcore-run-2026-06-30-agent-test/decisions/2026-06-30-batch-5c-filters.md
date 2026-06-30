---
source: codex/dev
date: 2026-06-30
batch: batch-5c
requirements: [R3, R8, R9]
---

# Batch 5c Client-Side Filters

## Decision

Keep roster and history filtering entirely in the Angular view-model over the loaded dashboard payload. Use the selected history gate as the optional latest-summary gate scope; when no gate is selected, summarize the latest run across all gates.

## Counterfactual

Add new backend filter endpoints or fetch filtered metadata per control change.

## Reasoning

The brief said backend metadata APIs already support query filters, but B5c should prefer client-side filtering over loaded dashboard data unless a proven API gap appears. The loaded dashboard payload already contains models and runs needed for this operational view, so client-side filtering preserves the API-only frontend boundary without adding backend surface area.

## Consequences

- Filter options, visible model rows, visible run rows, and latest result summaries are deterministic pure helpers with focused tests.
- Gate-scoped latest summaries follow the run history gate filter, which gives users one shared gate lens across roster and history without adding another roster-only gate control.
