<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-4b: Persisted run lifecycle and attempt tracking

Batch ID: batch-4b
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R2, R7, R8, R12
North-star anchors: local-first runner orchestration; deterministic low-token gates; no paid model calls in tests
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 35min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=opus)
  Why: multi-module integration across API, DB repositories, runner adapters, and gate workspace/verifier layer.

Context (from context-handoff.md):
B4a is committed as `22fbbd7 Add runner adapter package`.
`packages/gates` already provides manifest loading, isolated workspace copy/snapshot/finalize, verifier execution, path classification, and cleanup.
`packages/runner` already provides no-shell generic CLI and Kloo adapters with bounded log capture and tmux launch metadata.
SQLite already has `runs` and `run_attempts` tables/repositories; API currently exposes only metadata CRUD.

Requirements section (verbatim from og-requirements.md):
"R2. Configurable runner system"
"R7. Run execution and verification"
"R8. Persistent results memory"
"R12. Future Cloudflare portability"

Observed (current state):
- `apps/api/src/main.ts` can create/list/update run and attempt records, but it does not execute a gate through a runner.
- `packages/gates/src/index.ts` can create/finalize a verifier workspace but no service persists those results.
- `packages/runner/src/index.ts` can execute a runner request but no API orchestration uses it.
- `packages/db/src/index.ts` persists all fields required for run/attempt history.

Expected (acceptance criteria):
- Add a local orchestration path that creates or updates a run lifecycle from queued/running to passed/failed/cancelled/error-equivalent using the existing schemas. If core status enum changes are needed, keep them minimal and tested.
- For each attempt, create an isolated workspace from a gate fixture, write the selected gate task prompt to an artifact/prompt file, execute the configured runner adapter, finalize the gate verifier, and persist:
  - attempt number, status, command, exit code, duration, changed files, protected edits, outside-allowed edits, verifier result summary, bounded log excerpt, error if any, artifact path, started/completed timestamps.
- Enforce manifest `maxAttempts`; stop early when the attempt passes.
- Use the existing runner adapter package. Do not shell out through string commands.
- Add a protected API endpoint for launching a run from model + gate selection, using existing metadata records. Keep it local-process only; no background queue needed in this slice.
- Tests must use a deterministic fake generic CLI only. No real Kloo, OpenRouter, LM Studio, llama.cpp, or paid/local model invocation.
- Preserve CF-ready separation: frontend never shells; API calls an orchestration service; runner/gate packages stay reusable.

Likely files:
- apps/api/src/main.ts
- apps/api/src/main.test.ts
- apps/api/package.json
- packages/core/src/index.ts
- packages/db/src/index.ts
- Optional: a new API-local service file if it keeps `main.ts` small
- Optional: batch artifacts under `projcore-run-2026-06-30-agent-test/batch-4b/`

Scope:
- Implement only B4b. No Angular UI, reports/export UI, model roster redesign, Kloo feature changes, or real model execution.
- This is ONE vertical slice: API-triggered execution of a deterministic generic-CLI gate and persisted attempt history.
- Do not change Cards gate rules unless a test proves the orchestration service cannot work with the existing manifest contract.
- Surgical only. No "while I'm in here" scope creep.
- Robust polled assertions, not one-shot checks. Assert the OUTCOME, never just that an action fired.
- Escape valve: if full API endpoint wiring is too large, propose a split before coding; do not silently widen.

Plan handshake protocol (MANDATORY before implementation):
1. Read this brief in full. Read referenced files.
2. Reply with PROPOSED: mechanism-level diagnosis + planned files + risks + estimate confirmation.
3. Confirm or counter-propose the effort tier (one-line "why"). Higher wins on conflict.
4. End reply with: STATUS: PROPOSED — <one-line approach> · complexity: <confirmed-or-counter> · why: <one line>.
5. Wait for projcore APPROVED-PLAN before writing code.
6. If REVISE-PLAN returned, address gaps, re-emit STATUS: PROPOSED.

After APPROVED-PLAN:
7. Implement at the agreed mode chord — set `/model` (codex) or apply thinking marker (Claude) per APPROVED-PLAN tier. Default-cap at medium; auto-escalate to high on the 2nd send-back on this task (log in changes.md).
8. Reply with STATUS: DONE — <one-line summary> when build + targeted tests green.

Required artifacts:
- batch-4b/scenarios.md
- batch-4b/changes.md (User Report verbatim + Root Cause mechanism + Code Changes per-file WHY)
- batch-4b/review.md
- batch-4b/test-report.md
- batch-4b/screenshots/not-applicable.md
- batch-4b/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for any non-trivial autonomous call (if none, state explicitly: "Autonomous decisions: none").

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-4b <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-4b[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
