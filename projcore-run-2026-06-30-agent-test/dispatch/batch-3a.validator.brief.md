<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3a Validator: validate gate manifest loader and cheap Gate 0/1 fixtures

Batch ID: batch-3a
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R4, R6
North-star anchors: plug-and-play deterministic gate packs; cheap initial gates; local filesystem manifests
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 15min
Effort tier (PROJCORE-PROPOSED — validator confirms or counter-proposes): medium
  Mode chord: Codex55 validator effort medium
  Validator topology: 2-agent (implementer=Spark, validator=Codex55)
  Why: focused package validation with deterministic tests after one correction loop.

Context:
B1 foundation and B2 backend are accepted and committed.
B3 was split. B3a should only implement manifest schema/discovery, built-in cheap Gate 0/1 manifests, tests, and B3a artifacts.
Spark implemented B3a and needed one correction because `@agent-test/gates` initially failed TypeScript build; coordinator pre-check now passes.

Requirements section (verbatim from og-requirements.md):
"## R4. Plug-And-Play Gates

Support expandable gate/test packs from filesystem manifests so new tests can be added later.

Acceptance:

- Gate loader discovers manifest-backed test packs.
- Gate manifests define tasks, allowed paths, protected paths, verifier commands, max attempts, cleanup behavior, difficulty, and tags.
- Adding a new gate folder does not require backend code changes for basic listing/execution.

## R6. Deterministic, Low-Token Initial Gates

Provide cheaper deterministic early gates to screen weak models before large tests.

Acceptance:

- Gate 0/1 style smoke tests exist with small prompts and deterministic verifiers.
- Defaults limit cheap gates to low attempts.
- Users can choose which gates to run and can stop on failure or continue."

Observed:
- Files changed under `packages/gates`, B3a run artifacts, and run queue/progress/callback docs.
- Coordinator command proof already passed:
  - `corepack pnpm --filter @agent-test/gates run build`
  - `corepack pnpm --filter @agent-test/gates run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `bash scripts/doctor.sh`

Expected validation:
- Run the required commands independently.
- Inspect `packages/gates/src/index.ts`, `packages/gates/src/index.test.ts`, and `packages/gates/fixtures/*/manifest.json`.
- Verify loader discovers manifest-backed folders from configurable root and built-in fixtures.
- Verify validation covers malformed JSON, missing required fields, missing manifest files, and duplicate IDs.
- Verify manifest structure includes tasks, allowed/protected paths, verifier commands, max attempts, cleanup behavior, difficulty, tags, and default stop-on-failure policy.
- Verify Gate 0/1 prompts are small/deterministic and max attempts are low.
- Verify no execution engine, runner adapter, API integration, UI, Cards Gate 5/6, reports, or Cloudflare behavior was added.
- Verify no generated `dist/` or `node_modules/` changes are staged as source changes.

Likely files:
- packages/gates/src/index.ts
- packages/gates/src/index.test.ts
- packages/gates/package.json
- packages/gates/fixtures/gate-0-smoke/manifest.json
- packages/gates/fixtures/gate-1-structured-fix/manifest.json
- projcore-run-2026-06-30-agent-test/batch-3a/*

Scope:
- Validate only B3a against R4/R6.
- Do not implement fixes unless projcore sends a correction/direct-fix brief.
- Surgical validation only. No "while I'm in here" scope creep.
- Robust assertions: verify outcomes, not just command execution.

Required artifacts:
- Update `projcore-run-2026-06-30-agent-test/batch-3a/independent-validation.md` with validator result.
- If failing, write `projcore-run-2026-06-30-agent-test/corrections/batch-3a-iter2.md` with exact gaps.
- If you make a non-trivial validation decision, add/update a decision record; otherwise state "Autonomous decisions: none".

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-3a WORKING "Starting independent B3a validation"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-3a[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
