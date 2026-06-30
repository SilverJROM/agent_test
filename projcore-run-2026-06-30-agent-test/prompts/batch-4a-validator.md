<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-4a Validator: validate runner adapter package

Batch ID: batch-4a
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R2, R7, R12
North-star anchors: pluggable runner adapters; Kloo + generic CLI; no-shell execution; runner boundary
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 25min
Effort tier (PROJCORE-PROPOSED — validator confirms or counter-proposes): high
  Mode chord: Opus validator
  Validator topology: 2-agent (implementer=Codex55, validator=Opus)
  Why: process execution and command templating are safety-critical boundaries.

Context:
B4a implementation replaced the `packages/runner` placeholder with runner adapters and package tests. Validate current uncommitted workspace; do not commit. B4b will handle API/repository persisted run lifecycle, so B4a should remain package-only.

Requirements section (verbatim from og-requirements.md):
"## R2. Configurable Runner System

Support pluggable runners with built-in support for `kloo` and a generic CLI runner.

Acceptance:

- Runner profiles can be configured and listed.
- Kloo runner settings include command, mode/headless or tmux-capable metadata, model/alias args, and environment variables.
- Generic CLI runner can execute a templated command against an isolated workspace.
- Runner abstraction does not hard-code Kloo-only assumptions.

## R7. Run Execution And Verification

Execute selected model/runner/gate combinations through isolated workspaces and deterministic verifier commands.

Acceptance:

- Run creation stores model, runner, gate, tasks, settings, and status.
- Each attempt captures duration, command, exit status, verifier result, changed files, protected/outside edits, and concise logs.
- Protected path edits or outside-allowed edits fail the attempt.
- Workspaces are deleted after metadata capture unless explicitly kept.

## R12. Future Cloudflare Portability

Keep boundaries compatible with a future Cloudflare control-plane split without implementing Cloudflare deployment now.

Acceptance:

- DB access goes through a repository boundary.
- Runner execution is isolated behind adapters.
- No frontend code directly shells out.
- Cloudflare deployment is documented as future work, not required for v1."

Expected validation:
- Run independently:
  - `corepack pnpm --filter @agent-test/runner run build`
  - `corepack pnpm --filter @agent-test/runner run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `bash scripts/doctor.sh`
- Inspect:
  - `packages/runner/src/index.ts`
  - `packages/runner/src/index.test.ts`
  - `packages/runner/package.json`
  - `projcore-run-2026-06-30-agent-test/batch-4a/*`
- Verify:
  - generic CLI adapter executes structured executable + argv in workspace;
  - generic CLI templating covers workspace/prompt/promptFile/modelAlias/gateId/attemptNumber;
  - no shell execution is used for process mode (`spawn` with `shell: false`);
  - injected prompt characters are passed literally, not shell-expanded;
  - timeout reports `timedOut`, duration, signal/exit, and bounded log excerpts;
  - Kloo-specific flags/metadata live only in the Kloo adapter;
  - Kloo headless command includes command/model/workspace/prompt or prompt file/context/temperature/effort/max steps/env/extra args as applicable;
  - Kloo tmux mode returns tmux-capable metadata and does not execute real tmux in tests;
  - manual/unsupported runners fail clearly;
  - result shape can support B4b attempt persistence fields (duration, command, argv, exit code, logs, error);
  - diff scope is `packages/runner` plus B4a artifacts only;
  - no API/DB/UI/gate fixture/report behavior was added;
  - no prohibited deferral markers were added.
- Add at least one independent temp runtime probe beyond existing tests if useful, especially for command-not-found or log truncation behavior.

If failing:
- Write `projcore-run-2026-06-30-agent-test/corrections/batch-4a-iter1.md` with exact gaps.
- Emit `REPRO-STILL-PRESENT`.

If passing:
- Update `projcore-run-2026-06-30-agent-test/batch-4a/independent-validation.md` with PASS evidence.
- Emit `REPRO-CLEARED-ON-LOCAL`.

Required artifacts:
- Updated `projcore-run-2026-06-30-agent-test/batch-4a/independent-validation.md`
- If no autonomous validation decision was made, state "Autonomous decisions: none".

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-4a WORKING "Starting independent B4a validation"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-4a[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
