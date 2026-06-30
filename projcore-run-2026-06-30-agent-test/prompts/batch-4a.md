<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-4a: add Kloo and generic CLI runner adapters in packages/runner

Batch ID: batch-4a
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R2, R7, R12
North-star anchors: pluggable runner adapters; Kloo + generic CLI; no-shell execution; local-first process isolation
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 30min
Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: Codex55 implementation
  Validator topology: 2-agent (validator=Opus unless Opus weekly budget is below fallback threshold)
  Why: process execution and command templating are safety-critical boundaries.

Context:
B3b already provides isolated workspaces, snapshot/change classification, verifier command execution, and cleanup in `packages/gates`.
B3c provides cleanroom Cards gates.
`packages/runner/src/index.ts` is currently only a placeholder. B4a should implement runner package adapters only. B4b will connect these adapters to repositories/API run lifecycle and persisted attempts.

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

Observed:
- `packages/runner/src/index.ts` only exports `runPlaceholder`.
- Core metadata already has `Runner.kind` values `kloo`, `generic-cli`, `manual`, runner `command`, runner `mode`, runner `env`, and model `modelAlias`.
- B3b verifier execution already demonstrates no-shell process handling; B4a can use similar patterns but must remain runner-focused.

Expected:
- Replace the placeholder with runner adapter contracts and built-in adapters:
  - `RunnerAdapter` interface with structured `buildCommand` and `run`/`execute` method.
  - `createRunnerAdapter` or equivalent factory that supports `generic-cli`, `kloo`, and rejects unsupported/manual execution clearly.
  - Shared request/result types covering runner metadata, model alias, workspace dir, task prompt, prompt file path if used, settings, env, timeout, attempt number, and gate id.
- Generic CLI adapter:
  - Executes a templated command against an isolated workspace.
  - Uses structured executable + args, not shell command strings.
  - Supports placeholders such as `{{workspace}}`, `{{prompt}}`, `{{promptFile}}`, `{{modelAlias}}`, `{{gateId}}`, and `{{attemptNumber}}` in args/settings.
  - Captures duration, command display string, argv, exit code, signal, timeout, stdout/stderr excerpts, log excerpt, and error.
- Kloo adapter:
  - Builds/runs headless Kloo commands from runner command, model alias, workspace, prompt/prompt file, ctx/temperature/effort/max steps/settings where supplied.
  - Supports tmux-capable metadata: when mode is `tmux`, return/build a tmux launch command/metadata without forcing callers to treat every runner as Kloo.
  - Keeps Kloo-specific flags inside the Kloo adapter.
  - Merges runner env and request env without leaking unrelated secrets into logs.
- Process safety:
  - Use `child_process.spawn` or equivalent with `shell: false`.
  - Do not call Kloo or external network in tests.
  - Timeouts must terminate child process and report timedOut.
  - Logs must be concise/truncated deterministically.
- Tests:
  - Add `packages/runner/src/index.test.ts`.
  - Prove generic CLI executes a Node fixture in a temp workspace and receives templated workspace/prompt/model args.
  - Prove generic CLI does not shell-expand injected characters.
  - Prove timeout is reported deterministically.
  - Prove Kloo headless command construction includes model/ctx/effort/workspace/prompt settings without hard-coded caller assumptions.
  - Prove Kloo tmux mode returns tmux-capable metadata/command without executing real tmux in tests.
  - Prove unsupported/manual adapter fails clearly.
- Package scripts may be updated if runner tests need `node --test dist/index.test.js`.

Scope:
- Edit only `packages/runner`, small shared core types only if strictly needed, and B4a artifacts.
- Do not add API routes, DB persistence, Angular UI, report exports, gate fixtures, model roster changes, or actual Kloo integration tests.
- Do not edit generated `dist/` or `node_modules/`.
- No TODO/FIXME/follow-up markers.

Required verification:
- `corepack pnpm --filter @agent-test/runner run build`
- `corepack pnpm --filter @agent-test/runner run test`
- `corepack pnpm run build`
- `corepack pnpm run test`
- `bash scripts/doctor.sh`

Plan handshake protocol:
1. Read this brief in full and inspect relevant current files.
2. Reply with PROPOSED: mechanism-level diagnosis + planned files + risks + estimate confirmation.
3. Confirm or counter-propose the effort tier.
4. Wait for APPROVED-PLAN before writing code.
5. Emit DONE only after required verification is green.

Required artifacts:
- `projcore-run-2026-06-30-agent-test/batch-4a/scenarios.md`
- `projcore-run-2026-06-30-agent-test/batch-4a/changes.md`
- `projcore-run-2026-06-30-agent-test/batch-4a/review.md`
- `projcore-run-2026-06-30-agent-test/batch-4a/test-report.md`
- `projcore-run-2026-06-30-agent-test/batch-4a/screenshots/not-applicable.md`
- `projcore-run-2026-06-30-agent-test/batch-4a/independent-validation.md`
- decision record if any non-trivial autonomous call is made; otherwise state "Autonomous decisions: none".

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-4a PROPOSED "Planned runner adapter package"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-4a[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
