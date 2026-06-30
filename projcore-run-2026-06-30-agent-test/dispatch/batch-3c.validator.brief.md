<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3c Revalidator: validate corrected Cards Gate 5/6 verifiers

Batch ID: batch-3c
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R5, R4
North-star anchors: Cards Gate 5/6 cleanroom tests; deterministic locked verifiers; known-good solutions must pass
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 15min
Effort tier (PROJCORE-PROPOSED — validator confirms or counter-proposes): high
  Mode chord: Codex55 validator
  Validator topology: 2-agent (implementer=Grok Composer, validator=Codex55)
  Why: revalidate prior verifier contradictions with independent known-good probe.

Context:
Initial B3c validation failed because three Cards locked verifiers contradicted their prompts/rules.
The implementer applied Correction Iteration 1 and reports known-good probe PASS 4/4.
Validate current uncommitted workspace; do not commit.

Requirements section (verbatim from og-requirements.md):
"## R5. Cards Gate 5/6 Cleanroom Test Pack

Include Cards Gate 5/6 cleanroom tests for Lucky 9 and Pusoy Dos only.

Acceptance:

- Gate 5 includes medium rule-module tests for Lucky 9 core and Pusoy Dos rules.
- Gate 6 includes complex table/workflow tests for Lucky 9 table and Pusoy Dos table.
- Fixtures include prompts, seed target files, and locked verifiers.
- No old generated implementation files are imported.

## R4. Plug-And-Play Gates

Support expandable gate/test packs from filesystem manifests so new tests can be added later.

Acceptance:

- Gate loader discovers manifest-backed test packs.
- Gate manifests define tasks, allowed paths, protected paths, verifier commands, max attempts, cleanup behavior, difficulty, and tags.
- Adding a new gate folder does not require backend code changes for basic listing/execution."

Expected validation:
- Run independently:
  - `corepack pnpm --filter @agent-test/gates run build`
  - `corepack pnpm --filter @agent-test/gates run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `bash scripts/doctor.sh`
- Run an independent known-good temp-copy probe for all four Cards fixtures. You may use `projcore-run-2026-06-30-agent-test/batch-3c/known-good-probe.sh` as a reference, but inspect it first; if it looks biased or incomplete, write your own temp probe.
- Verify previous correction gaps are fixed:
  - Lucky 9 Gate 5 compare assertions match modulo hand values.
  - Lucky 9 Gate 6 uses one consistent first-two-player/next-two-banker deal rule in manifest, fixtures, and expected values.
  - Pusoy Dos Gate 6 accepts valid 4 over 3 and still rejects weaker/non-matching/out-of-turn plays.
- Recheck static constraints:
  - all four manifests load;
  - allowed paths are segment paths like `src`;
  - protected paths include `manifest.json`, `locked-verifier`, `fixtures`, and `package.json`;
  - verifier command is `node locked-verifier/verify.mjs`;
  - max attempts are 3 for Gate 5 and 4 for Gate 6;
  - cleanup `on-success`, stop-on-failure true;
  - no old `/home/agjrom/websites/cards` implementation imports;
  - no solved implementations in repo seed files;
  - no API/DB/runner/UI/report/Cloudflare scope creep;
  - no TODO/FIXME/follow-up markers.

If failing:
- Append/update `projcore-run-2026-06-30-agent-test/batch-3c/independent-validation.md` with exact failure evidence.
- Write `projcore-run-2026-06-30-agent-test/corrections/batch-3c-iter2.md` with exact gaps.
- Emit `REPRO-STILL-PRESENT`.

If passing:
- Update `projcore-run-2026-06-30-agent-test/batch-3c/independent-validation.md` with PASS evidence for the corrected probe.
- Emit `REPRO-CLEARED-ON-LOCAL`.

Required artifacts:
- Updated `projcore-run-2026-06-30-agent-test/batch-3c/independent-validation.md`
- If no autonomous validation decision was made, state "Autonomous decisions: none".

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-3c WORKING "Starting B3c revalidation after correction"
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
awk '/^\\[projcore DISPATCH\\][[:space:]]+validator[[:space:]]+batch-3c[[:space:]]+/{seen=1; found=0} seen && /^\\[projcore ACK\\][[:space:]]+validator[[:space:]]+batch-3c[[:space:]]+RECEIVED/{found=1} END{exit found ? 0 : 1}' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists after the newest validator dispatch — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
