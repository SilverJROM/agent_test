<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-6 Validator: Reports, doctor, docs, and deterministic smoke validation

Batch ID: batch-6
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R8, R9, R10, R12
North-star anchors: friend-friendly local install; persistent results memory; report exports; Cloudflare-ready boundaries
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 25min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: Claude Opus validation; inspect thoroughly but keep validation bounded.
  Validator topology: 2-agent (validator=opus)
  Why: final B6 closeout validates report exports, diagnostics, docs, local smoke, and full requirement closure.

Context (from context-handoff.md):
B6 is implemented and committed as `d37ac72` plus artifact-correction commit `5d083e5`.
Coordinator prechecks passed:
- `corepack pnpm --filter @agent-test/report run test` PASS (4/4)
- `corepack pnpm run build` PASS
- `corepack pnpm run test` PASS (web 13/13, gates 15/15, runner 6/6, report 4/4, db 2/2, api 5/5)
- `corepack pnpm run doctor` PASS
- `corepack pnpm run smoke:local` PASS
Generated Angular cache/test output was removed after validation.

Requirements section (verbatim from og-requirements.md):
"R1. Local-First Agent Test App"
"R8. Persistent Results Memory"
"R9. Web UI"
"R10. Installability And Friend-Friendly Use"
"R12. Future Cloudflare Portability"

Expected validation:
- Validate B6 acceptance:
  - `packages/report` exports deterministic markdown, CSV, JSON/structured helpers over existing core types;
  - report tests cover markdown, CSV escaping, JSON shape, and attempt grouping;
  - `scripts/doctor.sh` checks Node/corepack/pnpm, `.env`, auth password/secret, writable paths, SQLite runtime, and optional Kloo without printing secrets;
  - `scripts/smoke-local.mjs` builds first, starts API in-process on ephemeral localhost, authenticates over HTTP, executes deterministic `generic-cli` via `process.execPath`, verifies persistence/artifacts/workspace cleanup, exports markdown/CSV/JSON reports, and removes temp files;
  - README/docs describe actual app quickstart, LAN binding, config flow, validation commands, report usage, local auth, and local-v1/Cloudflare boundary;
  - no real Kloo/OpenRouter/llama.cpp/provider calls, no new gates, no UI redesign, no CF deploy.
- Run independent checks:
  - `corepack pnpm --filter @agent-test/report run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `corepack pnpm run doctor`
  - `corepack pnpm run smoke:local`
- Inspect policy markers in touched source/artifacts.
- Inspect final git status and confirm only projcore dispatch/state files are uncommitted; remove generated `apps/web/.angular` and `apps/web/dist-test` if your validation recreated them.
- Update only `projcore-run-2026-06-30-agent-test/batch-6/independent-validation.md` with your independent evidence.

Likely files:
- README.md
- docs/reporting.md
- package.json
- packages/report/package.json
- packages/report/src/index.ts
- packages/report/src/index.test.ts
- scripts/doctor.sh
- scripts/smoke-local.mjs
- projcore-run-2026-06-30-agent-test/batch-6/*

Scope:
- Validate only. Do not edit application code.
- You may update only `batch-6/independent-validation.md` and clean untracked generated validation output if created by your commands.
- If validation fails, emit `REPRO-STILL-PRESENT` with exact failing evidence.
- If validation passes, emit `REPRO-CLEARED-ON-LOCAL` with concise evidence.

Required artifacts:
- batch-6/independent-validation.md updated with independent validator evidence.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-6 <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-6[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
