<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3c: add Cards Gate 5/6 cleanroom Lucky9/Pusoy Dos fixture manifests and locked verifiers

Batch ID: batch-3c
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R5, R4
North-star anchors: Cards Gate 5/6 cleanroom tests; Lucky9 and Pusoy Dos only; locked deterministic verifiers; no old generated implementations
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 35min
(Fixture-heavy but no app/runtime integration.)

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): medium
  Mode chord: Grok Composer implementation
  Validator topology: 2-agent (validator=Codex55)
  Why: deterministic fixture/content work with focused package tests; B3b already owns execution safety.

Context:
B3a added manifest loading and Gate 0/1.
B3b added workspace/verifier execution and path enforcement.
B3c must add cleanroom Cards gates only. Do not import prior generated Lucky9/Pusoy implementations from `/home/agjrom/websites/cards` or any other old run. The seeds must be intentionally incomplete challenge files and the locked verifiers must define the expected behavior.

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

Expected (acceptance criteria):
- Add four fixture folders directly under `packages/gates/fixtures/`:
  - `cards-lucky9-gate5-core`
  - `cards-pusoydos-gate5-rules`
  - `cards-lucky9-gate6-table`
  - `cards-pusoydos-gate6-table`
- Each fixture folder contains:
  - `manifest.json`
  - `package.json` if needed by verifier/module format
  - `src/` seed target files that are intentionally incomplete but syntactically loadable
  - `locked-verifier/verify.mjs` deterministic verifier
  - optional `fixtures/` data files used only by verifier
- Each manifest:
  - uses allowed paths as segment paths, e.g. `src` (no glob syntax; current engine does segment-prefix matching);
  - protects `manifest.json`, `locked-verifier`, `fixtures`, and `package.json`;
  - uses verifier command `node locked-verifier/verify.mjs`;
  - has max attempts `3` for Gate 5 and `4` for Gate 6;
  - sets cleanup `on-success` and stop-on-failure true.
- Locked verifiers are self-contained Node scripts, no network, no external npm deps, deterministic assertions only.
- Add package tests proving:
  - all four Cards manifests load through `loadGateManifests`;
  - each required fixture file exists;
  - each Cards verifier is runnable against its incomplete seed and fails deterministically with an assertion/error message (this proves the verifier is live without requiring solved seed code).
- Do not implement solved game logic in seed files. Do not import old generated implementations.

Game behavior the verifiers should assert:
- Lucky 9 Gate 5 core:
  - card value: A=1, 2-9 face value, 10/J/Q/K=0;
  - hand value is sum modulo 10;
  - compare hands by hand value, tie returns draw/equal.
- Lucky 9 Gate 6 table:
  - deterministic table can accept players, deal from provided deck order, evaluate player/banker hands, produce winner, reject actions after finished, and expose immutable-ish round summary.
- Pusoy Dos Gate 5 rules:
  - rank order lowest to highest: 3,4,5,6,7,8,9,10,J,Q,K,A,2;
  - suit order lowest to highest: clubs, diamonds, hearts, spades;
  - compare singles and pairs by rank then highest suit;
  - reject invalid pairs / mixed hand types.
- Pusoy Dos Gate 6 table:
  - deterministic table enforces first lead contains 3 of clubs;
  - validates turns, pass behavior, control reset when all others pass, and finish order when a player empties hand;
  - rejects out-of-turn and weaker/non-matching plays.

Likely files:
- packages/gates/fixtures/cards-lucky9-gate5-core/*
- packages/gates/fixtures/cards-pusoydos-gate5-rules/*
- packages/gates/fixtures/cards-lucky9-gate6-table/*
- packages/gates/fixtures/cards-pusoydos-gate6-table/*
- packages/gates/src/index.test.ts
- projcore-run-2026-06-30-agent-test/batch-3c/*
- projcore-run-2026-06-30-agent-test/decisions/<date>-batch-3c-cards-cleanroom.md

Scope:
- Implement only fixture manifests/seeds/verifiers and tests for B3c.
- Do not add API routes, DB persistence, runner adapters, Angular UI, report export, or Cloudflare behavior.
- Do not edit generated `dist/` or `node_modules/`.
- Do not copy from `/home/agjrom/websites/cards` or old generated candidate outputs.
- No TODO/FIXME/follow-up markers.

Plan handshake protocol (MANDATORY before implementation):
1. Read this brief in full. Read referenced files.
2. Reply with PROPOSED: mechanism-level diagnosis + planned files + risks + estimate confirmation.
3. Confirm or counter-propose the effort tier (one-line "why"). Higher wins on conflict.
4. End reply with: STATUS: PROPOSED — <one-line approach> · complexity: <confirmed-or-counter> · why: <one line>.
5. Wait for projcore APPROVED-PLAN before writing code.
6. If REVISE-PLAN returned, address gaps, re-emit STATUS: PROPOSED.

After APPROVED-PLAN:
7. Implement at the agreed mode chord.
8. Run at least:
   - `corepack pnpm --filter @agent-test/gates run build`
   - `corepack pnpm --filter @agent-test/gates run test`
   - `corepack pnpm run build`
   - `corepack pnpm run test`
   - `bash scripts/doctor.sh`
9. Reply with STATUS: DONE — <one-line summary> when build + targeted tests are green.

Required artifacts:
- batch-3c/scenarios.md
- batch-3c/changes.md (User Report verbatim + Root Cause mechanism + Code Changes per-file WHY)
- batch-3c/review.md
- batch-3c/test-report.md
- batch-3c/screenshots/not-applicable.md
- batch-3c/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for any non-trivial autonomous call (if none, state explicitly: "Autonomous decisions: none").

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-3c PROPOSED "Planned Cards Gate 5/6 cleanroom fixtures"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-3c[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
