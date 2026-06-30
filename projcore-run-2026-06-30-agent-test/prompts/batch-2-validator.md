<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-2 Validator: independently validate backend API, auth, SQLite schema, and repository layer

Batch ID: batch-2
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R3, R8, R11, R12
North-star anchors: local-first Linux/macOS app; Angular frontend; Node API; SQLite persistence; Kloo/generic CLI later; simple local password gate; Cloudflare-ready boundaries only
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 30min
(non-test should be SHORT/atomic per §1.4c; this is validation of a high-floor schema/auth batch)

Effort tier (PROJCORE-PROPOSED — validator confirms or counter-proposes): high
  Mode chord: Claude Opus validator · read carefully · no implementation unless explicitly asked by projcore
  Validator topology: 2-agent (implementer=Codex55, validator=Opus)
  Why: schema, auth boundary, and repository boundary validation are high-floor checks.
  (Auto-pair: /fast OFF. Counter-propose tier if a hidden risk warrants higher; conflict → higher wins, logged.)

Context (from context-handoff.md):
Repo: `/home/agjrom/websites/agent_test`.
User wants `agent_test`: a reusable local-first web app for testing coding agents, logging persistent results, filtering model roster, and running deterministic plug-and-play gates.
B1 foundation is accepted and committed. B2 implementation is uncommitted and must be validated before acceptance.
Team rule: Codex55 implemented B2, so Opus is the independent validator.

Requirements section (verbatim from og-requirements.md):
"## R3. Configurable Model/Agent Roster

Allow users to define, view, tag, and filter agents/models.

Acceptance:

- Model profiles include id, display name, provider, model id/alias, runner id, context, cost metadata, RAM/self-host notes, capability tags, and active status.
- UI can filter by provider, runner, cost tier, RAM bucket, capability, and pass/fail history.
- Roster persists across restarts.

## R8. Persistent Results Memory

Persist all previous tests so users can tell what was tested and who passed/failed.

Acceptance:

- Run history persists in SQLite.
- Roster displays latest result and pass/fail by gate.
- Results include attempts, tokens when available, cost when available, duration, errors, and artifact paths.
- Reports can be exported as markdown, CSV, and JSON.

## R11. Simple Local Auth

Protect the local UI/API with a simple password/session gate.

Acceptance:

- Local password configured through `.env`.
- Unauthenticated users cannot access API data or run tests.
- Auth is intentionally simple and documented as local-only.

## R12. Future Cloudflare Portability

Keep boundaries compatible with a future Cloudflare control-plane split without implementing Cloudflare deployment now.

Acceptance:

- DB access goes through a repository boundary.
- Runner execution is isolated behind adapters.
- No frontend code directly shells out.
- Cloudflare deployment is documented as future work, not required for v1."

Observed (current state):
- B2 implementer reports core schemas/interfaces, SQLite migrations/repositories, Express auth/API, seed config, and tests are complete.
- Required implementer commands reportedly pass: `corepack pnpm run build`, `corepack pnpm run test`, `bash scripts/doctor.sh`.
- B2 artifacts exist under `projcore-run-2026-06-30-agent-test/batch-2/`.

Expected (acceptance criteria):
- R3 B2 portion: runner/model/gate roster metadata persists through SQLite repository and protected API routes; tags/filtering/basic upserts work; UI filtering is not required until B5.
- R8 B2 portion: run and run-attempt metadata persists with status, duration/cost/token fields, errors, artifact paths, and attempt metadata; markdown/CSV/JSON exports are not required until B6.
- R11: API data routes fail closed without auth; login/logout/session status work; secrets/passwords are not returned.
- R12: API uses repository interfaces; `better-sqlite3` stays in `packages/db`; no frontend code or API path shells out; runner execution remains behind future adapters and is not implemented in B2.
- Build/test/doctor pass from a clean current worktree state.
- Deferral-policy scan finds no illegal TODO/FIXME/follow-up/dead shim in implementation or B2 artifacts.

Likely files:
- apps/api/src/main.ts
- apps/api/src/main.test.ts
- packages/core/src/index.ts
- packages/db/src/index.ts
- packages/db/src/index.test.ts
- packages/db/migrations/001_init.sql
- configs/roster.example.json
- .env.example
- apps/api/package.json
- packages/core/package.json
- packages/db/package.json
- tsconfig.base.json
- projcore-run-2026-06-30-agent-test/batch-2/*

Scope:
- Validate only B2 against Req# R3, R8, R11, R12.
- Do not implement fixes unless projcore sends a correction/direct-fix brief.
- Do not widen into runner process execution, gate verifier execution, Angular UI screens, report export, or Cloudflare deployment.
- Surgical validation only. No "while I'm in here" scope creep.
- Robust polled assertions, not one-shot checks. Assert the OUTCOME, never just that an action fired.
- Escape valve: if the ideal proof is infeasible, fall back to the simpler proof and note it.

Plan handshake protocol (MANDATORY before validation):
1. Read this brief in full. Read referenced files.
2. Reply with WORKING: mechanism-level validation plan + files/commands to inspect + risks.
3. Confirm or counter-propose the effort tier (one-line "why"). Higher wins on conflict.
4. End reply with: STATUS: WORKING — <one-line approach> · complexity: <confirmed-or-counter> · why: <one line>.
5. Start validation immediately; validators do not need separate plan approval unless you find scope contradiction.
6. If you find a blocker, emit STATUS: REPRO-STILL-PRESENT with exact file/line/command evidence.

After validation:
7. Run at least: `corepack pnpm run build`, `corepack pnpm run test`, `bash scripts/doctor.sh`.
8. Review B2 diff and artifacts.
9. Reply with STATUS: REPRO-CLEARED-ON-LOCAL if B2 passes, or STATUS: REPRO-STILL-PRESENT if it fails. Include precise evidence.

Required artifacts:
- Update `projcore-run-2026-06-30-agent-test/batch-2/independent-validation.md` with independent validator result and evidence.
- If failing, write `projcore-run-2026-06-30-agent-test/corrections/batch-2-iter1.md` with exact gaps and recommended correction scope.
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for any non-trivial autonomous call (if none, state explicitly: "Autonomous decisions: none").

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-2 WORKING "Starting independent B2 validation"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-2[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
