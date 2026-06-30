<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-5c Validator: Roster/history filters and latest summaries

Batch ID: batch-5c
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R3, R8, R9
North-star anchors: reusable model roster; persistent results memory; operational dashboard
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 25min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: Claude thinking marker none; inspect thoroughly but keep validation bounded.
  Validator topology: 2-agent (validator=opus)
  Why: independent validation of user-visible filter/summarization behavior and mobile layout.

Context (from context-handoff.md):
B5c is committed at HEAD `a5d21a1` by the implementer. It adds client-side roster/history filters, latest result summaries, focused view-model tests, and desktop/mobile screenshots.
Coordinator reran `corepack pnpm --filter @agent-test/web run test`, `corepack pnpm run build`, `corepack pnpm run test`, and `bash scripts/doctor.sh`; all passed.

Requirements section (verbatim from og-requirements.md):
"R3. Configurable Model/Agent Roster"
"R8. Persistent Results Memory"
"R9. Web UI"

Expected validation:
- Validate B5c acceptance:
  - model roster filters for provider, runner, cost tier, RAM bucket, capability, and latest result status;
  - run history filters for model, gate, and status;
  - clear/reset filter action;
  - filter options derived from loaded data;
  - model table latest result summary includes status/gate/duration/created;
  - filtered run history remains selectable and selected-run detail stays stable;
  - empty states exist for no matching models/runs;
  - mobile screenshots show controls/headings fit, with table overflow confined to table wrappers.
- Run independent checks:
  - `corepack pnpm --filter @agent-test/web run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `bash scripts/doctor.sh`
- Inspect scope:
  - frontend-only source changes under `apps/web`;
  - no backend migrations/routes, runner/gate/Kloo/model runtime changes, report exports, or B6 docs.
- Inspect policy markers in touched source/artifacts.
- Update `projcore-run-2026-06-30-agent-test/batch-5c/independent-validation.md` with independent validator evidence.

Likely files:
- apps/web/src/app/app.component.ts
- apps/web/src/app/app.component.html
- apps/web/src/app/dashboard-view-model.ts
- apps/web/src/app/dashboard-view-model.test.ts
- apps/web/src/styles.css
- projcore-run-2026-06-30-agent-test/batch-5c/*

Scope:
- Validate only. Do not edit application code.
- You may update only `batch-5c/independent-validation.md` for validator evidence.
- If validation fails, emit `REPRO-STILL-PRESENT` with exact evidence.
- If validation passes, emit `REPRO-CLEARED-ON-LOCAL` with concise evidence.

Required artifacts:
- batch-5c/independent-validation.md updated with independent validator evidence.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-5c <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-5c[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
