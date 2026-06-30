<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3c Validator: validate Cards Gate 5/6 cleanroom fixtures and locked verifiers

Batch ID: batch-3c
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R5, R4
North-star anchors: Cards Gate 5/6 cleanroom tests; Lucky9 and Pusoy Dos only; deterministic locked verifiers; no old generated implementations
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 25min
Effort tier (PROJCORE-PROPOSED — validator confirms or counter-proposes): high
  Mode chord: Codex55 validator
  Validator topology: 2-agent (implementer=Grok Composer, validator=Codex55)
  Why: gate fixtures are deterministic but must be proven cleanroom, runnable, and not impossible.

Context:
B3a added manifest loading and Gate 0/1.
B3b added isolated workspace/verifier execution and path enforcement.
B3c implementation by Grok Composer added four Cards fixture packs and tests. Validate current uncommitted workspace; do not commit.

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
- Inspect:
  - `packages/gates/fixtures/cards-lucky9-gate5-core`
  - `packages/gates/fixtures/cards-pusoydos-gate5-rules`
  - `packages/gates/fixtures/cards-lucky9-gate6-table`
  - `packages/gates/fixtures/cards-pusoydos-gate6-table`
  - `packages/gates/src/index.test.ts`
- Verify all four manifests:
  - load through `loadGateManifests`;
  - use allowed paths as segment paths like `src`, not globs;
  - protect `manifest.json`, `locked-verifier`, `fixtures`, and `package.json`;
  - use verifier command `node locked-verifier/verify.mjs`;
  - use max attempts 3 for Gate 5 and 4 for Gate 6;
  - use cleanup `on-success` and stop-on-failure true.
- Verify all four seed files are intentionally incomplete but syntactically loadable.
- Verify locked verifiers are self-contained Node scripts with no network and no external npm deps.
- Verify current package tests prove each verifier fails deterministically against the incomplete seed.
- Add an independent temp-copy runtime probe beyond existing tests that patches in a known-good solution for each fixture and proves each verifier can pass. Do this only in a temporary directory; do not alter repo source fixtures.
- Verify no old generated implementation files from `/home/agjrom/websites/cards` or prior candidate outputs were imported.
- Verify scope did not add API routes, DB persistence, runner adapters, Angular UI, report export, or Cloudflare behavior.
- Verify no TODO/FIXME/follow-up markers were added.

If failing:
- Write `projcore-run-2026-06-30-agent-test/corrections/batch-3c-iter1.md` with exact gaps and suggested correction.
- Emit `REPRO-STILL-PRESENT`.

If passing:
- Update `projcore-run-2026-06-30-agent-test/batch-3c/independent-validation.md` with concise evidence including known-good temp probe result.
- Emit `REPRO-CLEARED-ON-LOCAL`.

Required artifacts:
- `projcore-run-2026-06-30-agent-test/batch-3c/independent-validation.md`
- If no autonomous validation decision was made, state "Autonomous decisions: none".

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-3c WORKING "Starting independent B3c validation"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-3c[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
