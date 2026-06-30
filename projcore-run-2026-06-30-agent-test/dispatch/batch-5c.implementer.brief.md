<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-5c: Roster and history filters with latest summaries

Batch ID: batch-5c
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R3, R8, R9
North-star anchors: reusable model roster; persistent results memory; operational dashboard
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 30min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=opus)
  Why: user-visible filtering and latest-result summarization across roster/history data.

Context (from context-handoff.md):
B5a delivered the authenticated Angular dashboard shell. B5b added run launcher, selectable run details, attempt rows, and corrected desktop/mobile screenshots.
Backend metadata APIs already support query filters, but B5c should prefer client-side filtering over loaded dashboard data unless a proven API gap appears.
B6 owns reports/export/docs/e2e; do not add exports here.

Requirements section (verbatim from og-requirements.md):
"R3. Configurable Model/Agent Roster"
"R8. Persistent Results Memory"
"R9. Web UI"

Observed (current state):
- `apps/web/src/app/app.component.html` lists all models and recent runs but has no roster/history filter controls.
- Model rows do not show latest pass/fail per selected gate.
- Recent runs are always capped by `recentRuns(data.runs)` with no status/model/gate filter.
- `dashboard-view-model.ts` already holds deterministic UI helpers and focused tests.

Expected (acceptance criteria):
- Add practical dashboard filter controls:
  - model roster filters for provider, runner, cost tier, RAM bucket, capability, and latest result status;
  - run history filters for model, gate, and status;
  - reset/clear filter action.
- Filter option lists must be derived from current loaded data and should not require manual file edits.
- Model table must show latest result summary per model:
  - latest run status for the selected/latest relevant gate;
  - latest gate id or `-`;
  - latest duration when available;
  - latest run created time when available.
- Run history table must show filtered runs and keep selected-run detail usable. If the selected run is filtered out, preserve detail only when it is still in `data.runs`; do not crash.
- Add empty-state text for filters that match no models/runs.
- Keep UI dense, responsive, and operational. No report exports, no charts, no marketing/hero layout.
- Frontend must remain API-only: no shell/runtime/model calls.
- Preserve commands:
  - `corepack pnpm --filter @agent-test/web run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `bash scripts/doctor.sh`
- Add focused tests for filter option derivation, model filtering, run filtering, and latest result summaries.
- Create B5c artifacts under `projcore-run-2026-06-30-agent-test/batch-5c/` with desktop/mobile screenshots if feasible.

Likely files:
- apps/web/src/app/app.component.ts
- apps/web/src/app/app.component.html
- apps/web/src/app/dashboard-view-model.ts
- apps/web/src/app/dashboard-view-model.test.ts
- apps/web/src/styles.css
- projcore-run-2026-06-30-agent-test/batch-5c/*
- projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-5c-filters.md

Scope:
- Implement only B5c. No report exports, no backend migrations, no runner/gate/Kloo/model runtime changes, no new gate packs.
- Prefer client-side filters over the already loaded dashboard response.
- This is ONE vertical slice: authenticated users can filter roster/history and see latest result summaries.
- Surgical only. No unrelated redesign.
- Text must not clip on desktop or mobile screenshots.

Plan handshake protocol (MANDATORY before implementation):
1. Read this brief in full. Read referenced files.
2. Reply with PROPOSED: mechanism-level diagnosis + planned files + risks + estimate confirmation.
3. Confirm or counter-propose the effort tier (one-line "why"). Higher wins on conflict.
4. End reply with: STATUS: PROPOSED — <one-line approach> · complexity: <confirmed-or-counter> · why: <one line>.
5. Wait for projcore APPROVED-PLAN before writing code.
6. If REVISE-PLAN returned, address gaps, re-emit STATUS: PROPOSED.

After APPROVED-PLAN:
7. Implement at the agreed mode chord.
8. Reply with STATUS: DONE — <one-line summary> when build + targeted tests green.

Required artifacts:
- batch-5c/scenarios.md
- batch-5c/changes.md (User Report verbatim + Root Cause mechanism + Code Changes per-file WHY)
- batch-5c/review.md
- batch-5c/test-report.md
- batch-5c/screenshots/ (desktop/mobile if feasible)
- batch-5c/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for non-trivial autonomous choices.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-5c <STATE> "<note>"
```

The callback line template is: [projcore callback] <role> <batch-id> STATUS:

## Role-scoped closed enum (anything else = INVALID-STATE)

```
implementer states: PROPOSED | REVISE-PLAN | WORKING | DONE | BLOCKED | NEEDS-INFO
validator states:   WORKING | REPRO-CONFIRMED | REPRO-FAILED | REPRO-CLEARED-ON-LOCAL | REPRO-STILL-PRESENT | BLOCKED | NEEDS-INFO

NEVER emit (coordinator-only): APPROVED-PLAN | GATE-REOPEN | ACK
```

## ACK stop-rule

Before emitting any callback, run:
```
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-5c[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
