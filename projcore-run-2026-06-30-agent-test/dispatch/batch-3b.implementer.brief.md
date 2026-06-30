<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-3b: add isolated workspace/verifier execution with allowed/protected path checks

Batch ID: batch-3b
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R4, R7, R12
North-star anchors: deterministic gate packs; isolated local workspaces; protected path enforcement; runner adapters remain separate
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 35min
(This is a safety-critical filesystem/process slice; keep it narrow and do not add runner/API/UI integration.)

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: Codex55 effort high
  Validator topology: 2-agent (validator=Opus unless Opus budget is below fallback threshold)
  Why: process execution, workspace isolation, and path safety checks are high-floor behavior.
  (Auto-pair: /fast OFF. Codex: counter-propose tier if a hidden seam warrants higher; conflict → higher wins, logged.)

Context (from context-handoff.md):
Repo: `/home/agjrom/websites/agent_test`.
B1 foundation, B2 backend/auth/SQLite, and B3a gate manifests/cheap fixtures are accepted and committed.
B3b should build on `packages/gates` only unless a tiny shared type belongs in `packages/core`.
B4 will implement Kloo/generic CLI runner adapters and DB attempt tracking; do not implement those here.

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

Observed (current state):
- `packages/gates` has manifest schema/discovery and Gate 0/1 fixtures.
- No workspace copy, baseline snapshot, changed-file detection, allowed/protected path enforcement, verifier command execution, timeout handling, cleanup helper, or verifier result model exists.
- `packages/runner` remains a placeholder for B4 runner adapters.

Expected (acceptance criteria):
- Add a runner-agnostic gate execution utility in `packages/gates` that can:
  - create an isolated workspace by copying a provided seed/source directory into a workspace root;
  - snapshot the initial workspace state using deterministic relative file paths and content hashes;
  - run manifest verifier commands with `child_process.spawn` or equivalent **without a shell**, with cwd set to workspace dir, env minimized/inherited conservatively, timeout support, exit code capture, stdout/stderr excerpts, duration, and command metadata;
  - detect changed/added/deleted files after the attempt;
  - classify changed files against `allowedPaths` and `protectedPaths`;
  - mark an attempt failed when a protected path or outside-allowed path changed;
  - cleanup workspaces according to manifest cleanup behavior or explicit keep flag.
- Path handling must reject absolute paths, `..` traversal, and paths that escape the workspace.
- Add tests that prove:
  - workspace copy is isolated from source;
  - allowed edits pass;
  - protected edits fail and are reported;
  - outside-allowed edits fail and are reported;
  - verifier command failure/timeout/log excerpts are captured deterministically;
  - cleanup removes workspace unless keep is set.
- Keep this package-level and deterministic. Do not start agents, do not call Kloo, do not write SQLite, do not add API/UI screens.

Likely files:
- packages/gates/src/index.ts
- packages/gates/src/index.test.ts
- packages/gates/package.json if test/build support is needed
- projcore-run-2026-06-30-agent-test/batch-3b/*
- projcore-run-2026-06-30-agent-test/decisions/<date>-batch-3b-workspace-verifier.md

Scope:
- Implement only what's in this brief for Req#s R4, R7, R12.
- This is ONE focused safety slice. If your PROPOSED plan is bigger, propose a split.
- Do not implement Kloo/generic CLI runner adapters, DB run persistence, API endpoints, Angular UI, report exports, Cards Gate 5/6 content, or Cloudflare behavior.
- Do not edit generated `dist/` or `node_modules/`.
- Use structured process APIs, not shell command strings.
- Surgical only. No "while I'm in here" scope creep.
- Robust assertions: assert outcomes, changed paths, and failure classifications.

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
- batch-3b/scenarios.md
- batch-3b/changes.md (User Report verbatim + Root Cause mechanism + Code Changes per-file WHY)
- batch-3b/review.md
- batch-3b/test-report.md
- batch-3b/screenshots/not-applicable.md
- batch-3b/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for any non-trivial autonomous call (if none, state explicitly: "Autonomous decisions: none").

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-3b PROPOSED "Planned isolated workspace and verifier execution slice"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-3b[[:space:]]+RECEIVED' "/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
