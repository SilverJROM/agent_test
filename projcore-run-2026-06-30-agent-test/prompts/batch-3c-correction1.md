<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3c Correction Iteration 1: fix Cards verifier contradictions from known-good probe

Batch ID: batch-3c
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R5, R4
North-star anchors: Cards Gate 5/6 cleanroom tests; deterministic locked verifiers; known-good solutions must be able to pass
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 15min
Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): medium
  Mode chord: Grok Composer correction
  Validator topology: 2-agent (validator=Codex55)
  Why: precise verifier-fixture correction after independent known-good probe failure.

Context:
Your B3c implementation passed build/test/doctor, but Codex55 validation failed the required independent temp-copy known-good probe. The validator wrote:
- `projcore-run-2026-06-30-agent-test/batch-3c/independent-validation.md`
- `projcore-run-2026-06-30-agent-test/corrections/batch-3c-iter1.md`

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

Validator failure summary:
1. `packages/gates/fixtures/cards-lucky9-gate5-core/locked-verifier/verify.mjs`
   - Current verifier expects `compareHands([A,8], [9,K]) === "first"`, but both hands have value 9 and should draw.
   - Current verifier expects `[A,9]` to beat `[3,2]`, but `[A,9]` is 0 and `[3,2]` is 5.
   - Fix the compare fixtures/expectations so they match Lucky 9 modulo hand values and the manifest prompt.
2. `packages/gates/fixtures/cards-lucky9-gate6-table`
   - Manifest says `deal` consumes two cards to player then two to banker.
   - Current verifier/fixture expectations mix alternating and first-two/next-two behavior.
   - Choose one rule. Preferred: keep manifest rule first-two-to-player, next-two-to-banker, and update `fixtures/deck.json` plus verifier expected values/messages to match it consistently.
3. `packages/gates/fixtures/cards-pusoydos-gate6-table/locked-verifier/verify.mjs`
   - Current verifier expects Bob's 4 of diamonds to be rejected after Alice leads 3 of clubs, but 4 ranks above 3 in Pusoy Dos.
   - Fix the invalid-play check so it is invalid for a real stated reason, while preserving coverage for weaker/non-matching/out-of-turn rejection.

Expected correction:
- Make the locked verifier expectations internally consistent with their prompts/rules.
- Keep seed files incomplete; do not implement solved game logic in repo fixtures.
- Preserve manifest policy:
  - `allowedPaths: ["src"]`
  - protected `manifest.json`, `locked-verifier`, `fixtures`, `package.json`
  - verifier command `node locked-verifier/verify.mjs`
  - max attempts 3 for Gate 5 and 4 for Gate 6
  - cleanup `on-success` and stop-on-failure true
- Add or update package tests if needed so this class of contradiction is less likely. At minimum existing tests must still pass.
- Update B3c `test-report.md`, `review.md`, and `changes.md` with correction evidence.
- Update `projcore-run-2026-06-30-agent-test/batch-3c/independent-validation.md` only if you need to clarify implementer-side evidence; final validator will overwrite/append independent result.

Required verification before DONE:
- `corepack pnpm --filter @agent-test/gates run build`
- `corepack pnpm --filter @agent-test/gates run test`
- `corepack pnpm run build`
- `corepack pnpm run test`
- `bash scripts/doctor.sh`
- Run a temp-copy known-good probe for all four Cards fixtures and record PASS/FAIL. Do not write solved implementations into repo fixtures.

Scope:
- Edit only B3c fixture/verifier/data/test files and B3c artifacts needed for this correction.
- Do not add API routes, DB persistence, runner adapters, Angular UI, report export, Cloudflare behavior, or solved implementations.
- Do not edit generated `dist/` or `node_modules/`.
- No TODO/FIXME/follow-up markers.

Plan handshake protocol:
1. Read this brief and the validator correction file.
2. Emit STATUS: PROPOSED with a short correction plan and confirm scope.
3. Wait for APPROVED-PLAN before editing.
4. After approval, implement and emit STATUS: DONE only after all required verification is green.

Required artifacts:
- Updated `projcore-run-2026-06-30-agent-test/batch-3c/changes.md`
- Updated `projcore-run-2026-06-30-agent-test/batch-3c/test-report.md`
- Updated `projcore-run-2026-06-30-agent-test/batch-3c/review.md`

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-3c PROPOSED "Correction plan for Cards verifier contradictions"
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
awk '/^\\[projcore DISPATCH\\][[:space:]]+implementer[[:space:]]+batch-3c[[:space:]]+/{seen=1; found=0} seen && /^\\[projcore ACK\\][[:space:]]+implementer[[:space:]]+batch-3c[[:space:]]+RECEIVED/{found=1} END{exit found ? 0 : 1}' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists after the newest implementer dispatch — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
