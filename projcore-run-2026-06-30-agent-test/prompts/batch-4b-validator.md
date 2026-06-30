<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-4b Validator: Persisted run lifecycle and attempt tracking

Batch ID: batch-4b
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R2, R7, R8, R12
North-star anchors: local-first runner orchestration; deterministic low-token gates; no paid model calls in tests
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 20min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker think hard
  Validator topology: 2-agent (validator=opus)
  Why: independent validation of multi-module API/runner/gate persistence boundary.

Context (from context-handoff.md):
B4a runner adapters are committed as `22fbbd7`.
B4b implementer added API-local run execution in the current working tree and emitted DONE.
Coordinator-side checks passed: `corepack pnpm --filter @agent-test/api run test`, `corepack pnpm run build`, `corepack pnpm run test`, and `bash scripts/doctor.sh`.

Requirements section (verbatim from og-requirements.md):
"R2. Configurable runner system"
"R7. Run execution and verification"
"R8. Persistent results memory"
"R12. Future Cloudflare portability"

Observed (current state):
- New service: `apps/api/src/run-execution.ts`
- New route wiring: `apps/api/src/main.ts`
- New API tests: `apps/api/src/main.test.ts`
- B4b artifacts: `projcore-run-2026-06-30-agent-test/batch-4b/`

Expected (acceptance criteria):
- Validate that `POST /api/runs/execute` is protected by existing `/api` auth.
- Validate the route delegates to a service that uses repositories plus `@agent-test/gates` and `@agent-test/runner`; route/API code must not add direct shell/process execution.
- Validate a deterministic generic CLI run persists run lifecycle and attempt history: status, command, exit, duration, verifier summary, changed files, protected/outside edits, bounded log, artifact path, timestamps.
- Validate manifest `maxAttempts` caps retries even when request settings ask for more attempts.
- Validate prompt artifacts persist while successful workspaces clean up.
- Validate tests do not invoke real Kloo, local models, OpenRouter, LM Studio, llama.cpp, or network.
- Run focused and full verification commands if practical.

Likely files:
- apps/api/src/run-execution.ts
- apps/api/src/main.ts
- apps/api/src/main.test.ts
- apps/api/package.json
- pnpm-lock.yaml
- projcore-run-2026-06-30-agent-test/batch-4b/*

Scope:
- Validate only. Do not edit code unless explicitly redirected by projcore.
- If you find a blocking issue, emit `REPRO-STILL-PRESENT` with exact file/line and failing proof.
- If all checks pass, update `batch-4b/independent-validation.md` with concise evidence and emit `REPRO-CLEARED-ON-LOCAL`.
- Robust polled assertions, not one-shot checks. Assert the OUTCOME, never just that an action fired.

Plan handshake protocol (MANDATORY before implementation):
1. Read this brief in full. Read referenced files.
2. Reply with WORKING or direct terminal validator state as appropriate.
3. Confirm or counter-propose the effort tier only if materially wrong.
4. End reply with: STATUS: WORKING — <one-line validation start> or terminal state.

Required artifacts:
- Update batch-4b/independent-validation.md with independent validator evidence.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-4b <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-4b[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
