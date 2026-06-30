<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3a: add gate manifest loader and cheap Gate 0/1 fixture packs

Batch ID: batch-3a
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R4, R6
North-star anchors: plug-and-play deterministic gate packs; cheap initial gates; local-first filesystem manifests; no old generated implementation imports
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 25min
(non-test should be SHORT/atomic per §1.4c; >30min non-test means this brief should have been split)

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): medium
  Mode chord: codex Spark effort medium
  Validator topology: 2-agent (validator=Codex55)
  Why: standard package implementation with schema validation and focused tests; execution safety remains B3b.
  (Auto-pair: /fast ON iff tier ∈ {routine, medium}. Codex: counter-propose tier if a hidden seam warrants higher; conflict → higher wins, logged.)

Context (from context-handoff.md):
Repo: `/home/agjrom/websites/agent_test`.
B1 foundation and B2 backend/auth/SQLite are accepted and committed.
B3 was split to avoid over-broad agent tasks: B3a manifest loader + cheap fixtures, B3b workspace/verifier execution, B3c Cards Gate 5/6 fixtures.
Current `packages/gates/src/index.ts` is a placeholder. Do not edit generated `dist/` or `node_modules/`.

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

Observed (current state):
- `packages/gates/src/index.ts` exports only placeholder constants.
- There is no manifest schema, discovery function, fixture gate folder, or gate package test.
- B3b will implement workspace copy, verifier execution, cleanup, protected path enforcement, and run-attempt integration.

Expected (acceptance criteria):
- Replace placeholder exports with a typed gate manifest schema and loader.
- Loader discovers gate folders from a configurable root directory and reads `manifest.json`.
- Manifest includes: id, name, description, difficulty, tags, tasks, allowed paths, protected paths, verifier commands, max attempts, cleanup behavior, and default run policy such as stop-on-failure.
- Validation fails clearly for malformed manifests, duplicate ids, missing manifest files, and missing required task/verifier fields.
- Add built-in cheap Gate 0 and Gate 1 fixture folders under source-controlled non-generated paths.
- Cheap gate prompts are intentionally small and deterministic; max attempts are low.
- Add package tests for discovery, validation, duplicate detection, and built-in fixture loading.
- Do not execute verifier commands in this batch.

Likely files:
- packages/gates/src/index.ts
- packages/gates/src/index.test.ts
- packages/gates/fixtures/gate-0-smoke/manifest.json
- packages/gates/fixtures/gate-1-structured-fix/manifest.json
- packages/gates/package.json
- packages/gates/tsconfig.json if fixtures need copy/build support
- projcore-run-2026-06-30-agent-test/batch-3a/*

Scope:
- Implement only what's in this brief for Req#s R4 and R6.
- This is ONE atomic vertical slice (§1.4c): tight diff, provable by focused tests. If your PROPOSED plan is bigger, say so — propose a split, don't silently widen.
- Do not implement workspace creation, process execution, protected-path diff enforcement, runner adapters, API integration, Angular UI, Cards Gate 5/6, report export, or Cloudflare behavior.
- Do not edit generated `dist/` or `node_modules/`.
- Surgical only. No "while I'm in here" scope creep.
- Robust polled assertions, not one-shot checks. Assert the OUTCOME, never just that an action fired.
- Escape valve: if the ideal proof is infeasible, fall back to the simpler proof and note it.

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
- batch-3a/scenarios.md
- batch-3a/changes.md (User Report verbatim + Root Cause mechanism + Code Changes per-file WHY)
- batch-3a/review.md
- batch-3a/test-report.md
- batch-3a/screenshots/ (write `not-applicable.md` if no UI)
- batch-3a/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for any non-trivial autonomous call (if none, state explicitly: "Autonomous decisions: none").

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-3a PROPOSED "Planned manifest loader and cheap fixture gates"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-3a[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
