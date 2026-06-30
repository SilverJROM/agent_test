<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3b Validator: validate isolated workspace/verifier execution and path safety

Batch ID: batch-3b
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R4, R7, R12
North-star anchors: deterministic gate packs; isolated workspaces; no-shell verifier execution; protected path enforcement
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 25min
Effort tier (PROJCORE-PROPOSED — validator confirms or counter-proposes): high
  Mode chord: Claude Opus validator
  Validator topology: 2-agent (implementer=Codex55, validator=Opus)
  Why: process execution, filesystem isolation, and path safety validation are high-floor checks.

Context:
B3b was implemented by Codex55 and, unusually, committed before external validation:
- `ce80aab` implementation commit
- `b7296b1` evidence correction commit
Coordinator pre-check after these commits passed `@agent-test/gates` build/test, full repo build/test, doctor, and deferral scan.
Validate from current HEAD; do not rewrite commits.

Requirements section (verbatim from og-requirements.md):
"## R4. Plug-And-Play Gates

Support expandable gate/test packs from filesystem manifests so new tests can be added later.

Acceptance:

- Gate loader discovers manifest-backed test packs.
- Gate manifests define tasks, allowed paths, protected paths, verifier commands, max attempts, cleanup behavior, difficulty, and tags.
- Adding a new gate folder does not require backend code changes for basic listing/execution.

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
  - `corepack pnpm --filter @agent-test/gates run build`
  - `corepack pnpm --filter @agent-test/gates run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `bash scripts/doctor.sh`
- Inspect `packages/gates/src/index.ts` and `packages/gates/src/index.test.ts`.
- Verify:
  - workspace copy is isolated from seed/source directory;
  - snapshots use deterministic relative paths and content hashes;
  - verifier commands use structured process execution with `shell: false`;
  - verifier result captures command, args, exit code, signal, timeout, duration, stdout/stderr excerpts, and errors;
  - protected edits and outside-allowed edits fail attempts and are reported;
  - unsafe paths reject absolute paths, `..`, and workspace escape;
  - cleanup follows manifest cleanup behavior and keep flag;
  - implementation remains runner-agnostic and does not add Kloo/generic runner adapters, DB persistence, API routes, Angular UI, Cards Gate 5/6, reports, or Cloudflare behavior.
- Add at least one independent temp runtime probe beyond existing tests if useful.

Likely files:
- packages/gates/src/index.ts
- packages/gates/src/index.test.ts
- projcore-run-2026-06-30-agent-test/batch-3b/*

Scope:
- Validate only B3b against R4/R7/R12.
- Do not implement fixes unless projcore sends a correction/direct-fix brief.
- Do not alter commits.

Required artifacts:
- Update `projcore-run-2026-06-30-agent-test/batch-3b/independent-validation.md` with validator result.
- If failing, write `projcore-run-2026-06-30-agent-test/corrections/batch-3b-iter1.md` with exact gaps.
- If no autonomous validation decision was made, state "Autonomous decisions: none".

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-3b WORKING "Starting independent B3b validation"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-3b[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
