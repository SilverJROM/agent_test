<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3a Correction Iteration 1: fix gate manifest loader TypeScript build failure

Batch ID: batch-3a
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R4, R6
North-star anchors: deterministic gate manifest discovery; cheap Gate 0/1 fixtures
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 10min
Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): medium
  Mode chord: codex Spark effort medium
  Validator topology: 2-agent (validator=Codex55)
  Why: correction-only compile fix in one package.

Context:
Projcore accepted your B3a plan and you emitted DONE, but coordinator pre-check failed before validator dispatch.
This is a reopened correction after an older DONE ACK. Ignore ACK lines that appear before the current correction dispatch boundary; only stop if a new ACK appears after this correction dispatch.

Failure:
`corepack pnpm --filter @agent-test/gates run build` fails with TypeScript errors in `packages/gates/src/index.ts`.

Representative errors:
- `src/index.ts(19,20): error TS2769: No overload matches this call.`
- `src/index.ts(98,17): error TS2345: Argument of type 'unknown' is not assignable to parameter of type 'JsonValue | undefined'.`
- Similar TS2345 errors at lines 101, 105, 124, 128, 158, 160, 161, 163, 167, 170, 173, 176.

Expected correction:
- Fix the helper/type-guard signatures or local narrowing so `packages/gates` compiles under strict TS.
- Keep the B3a scope unchanged: manifest schema/discovery, Gate 0/1 fixtures, tests, artifacts.
- Do not implement workspace execution, API integration, UI, Cards gates, runner adapters, or reports.
- Run and record these commands before DONE:
  - `corepack pnpm --filter @agent-test/gates run build`
  - `corepack pnpm --filter @agent-test/gates run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
- Update `projcore-run-2026-06-30-agent-test/batch-3a/test-report.md` and `review.md` with actual test results.

Required artifacts:
- Existing B3a artifacts must remain present.
- Add/update test evidence in `batch-3a/test-report.md`.
- If you make a new autonomous implementation decision, add/update a decision record.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-3a PROPOSED "Correction plan for TypeScript build failure"
```

The callback line template is: [projcore callback] <role> <batch-id> STATUS:

## Role-scoped closed enum (anything else = INVALID-STATE)

```
implementer states: PROPOSED | REVISE-PLAN | WORKING | DONE | BLOCKED | NEEDS-INFO
validator states:   WORKING | REPRO-CONFIRMED | REPRO-FAILED | REPRO-CLEARED-ON-LOCAL | REPRO-STILL-PRESENT | BLOCKED | NEEDS-INFO

NEVER emit (coordinator-only): APPROVED-PLAN | GATE-REOPEN | ACK
```

The helper REJECTS coordinator-only states and any unknown token. Use WORKING only for non-terminal progress (first reply if no routeable state yet, or any reply >2min since last callback). Emit terminal/handshake state directly when you have it.

## ACK stop-rule

Before emitting any callback, run:
```
awk '/^\\[projcore DISPATCH\\][[:space:]]+implementer[[:space:]]+batch-3a[[:space:]]+/{seen=1; found=0} seen && /^\\[projcore ACK\\][[:space:]]+implementer[[:space:]]+batch-3a[[:space:]]+RECEIVED/{found=1} END{exit found ? 0 : 1}' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists after the newest implementer dispatch — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
