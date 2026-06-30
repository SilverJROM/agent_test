<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-6: Reports, doctor, docs, and deterministic smoke validation

Batch ID: batch-6
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R8, R9, R10, R12
North-star anchors: friend-friendly local install; persistent results memory; report exports; Cloudflare-ready boundaries
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 35min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=opus)
  Why: final closeout touches reporting, install diagnostics, docs, and an end-to-end smoke path.

Context (from context-handoff.md):
B1-B5c are accepted. The app is a pnpm monorepo with Angular web, Express API, SQLite repositories, gate fixtures, runner adapters, persisted run execution, and an authenticated dashboard with filters.
`packages/report` is still a placeholder. README still describes placeholders.
`scripts/doctor.sh` currently only checks node/corepack/pnpm/.env/rg/cat.
Run execution already supports deterministic generic CLI attempts against gate fixtures; use that for smoke validation, not real Kloo/model/network calls.

Requirements section (verbatim from og-requirements.md):
"R1. Local-First Agent Test App"
"R8. Persistent Results Memory"
"R9. Web UI"
"R10. Installability And Friend-Friendly Use"
"R12. Future Cloudflare Portability"

Observed (current state):
- `packages/report/src/index.ts` only exports a `ReportLine` placeholder.
- `package.json` has no report or smoke script.
- `scripts/doctor.sh` does not validate configured secrets, writable data/results/workspace paths, SQLite package/runtime availability, or optional Kloo command.
- README still says web/api/report packages are placeholders.
- Existing API tests prove execution behavior, but there is no user-facing smoke script that a friend can run after install.

Expected (acceptance criteria):
- Replace the report placeholder with deterministic markdown, CSV, and JSON export helpers for persisted results:
  - accept runs, attempts, models, gates, and runners from existing `@agent-test/core` types;
  - summarize status, model, runner, gate, attempts, duration, token/cost fields when available, errors, and artifact paths;
  - produce stable ordering and CSV escaping;
  - add focused tests for markdown, CSV escaping, JSON shape, and attempt grouping.
- Add a runnable local smoke validation script and root script:
  - should not call real Kloo, OpenRouter, llama.cpp, or network providers;
  - should create a temp SQLite DB, seed a generic CLI runner/model/gate, authenticate through the API app, execute a cheap deterministic gate, export a report from persisted records, assert workspace cleanup/artifact presence, and clean up temp files;
  - should be documented and included in final validation.
- Strengthen `scripts/doctor.sh`:
  - check Node/corepack/pnpm as today;
  - load `.env` safely enough for local diagnostics without printing secrets;
  - validate `AGENT_TEST_LOCAL_PASSWORD` is set and `AGENT_TEST_AUTH_SECRET` is at least 32 chars;
  - validate data/results/workspace paths are writable or creatable;
  - validate SQLite runtime dependency can be resolved/loaded;
  - report optional Kloo command presence as PASS/WARN, not fatal unless explicitly required by config.
- Update README and add concise docs if useful:
  - actual app structure and quickstart;
  - local auth and `.env`;
  - LAN binding;
  - model/runner/gate configuration flow;
  - running tests, smoke, doctor, and report exports;
  - local-only v1 plus future Cloudflare boundary note.
- Preserve commands:
  - `corepack pnpm --filter @agent-test/report run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `corepack pnpm run doctor`
  - new smoke script command
- Create B6 artifacts under `projcore-run-2026-06-30-agent-test/batch-6/`:
  - scenarios.md, changes.md, review.md, test-report.md, independent-validation.md placeholder, screenshots/README.md if no UI screenshots are needed.

Likely files:
- packages/report/src/index.ts
- packages/report/src/index.test.ts
- packages/report/package.json
- scripts/doctor.sh
- scripts/smoke-local.mjs or similar
- package.json
- README.md
- docs/*
- projcore-run-2026-06-30-agent-test/batch-6/*
- projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-6-closeout.md

Scope:
- Implement only B6. No real model/provider/Kloo calls. No new gate packs. No Cloudflare deploy. No broad UI redesign.
- Do not weaken existing auth, runner, workspace cleanup, or protected-path behavior.
- Keep report generation in `packages/report`; keep API/web free of shell/runtime coupling.
- This is one closeout vertical slice: friend can install, diagnose, smoke-test, and export result history.
- Surgical only. Do not edit unrelated project folders outside `/home/agjrom/websites/agent_test`.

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
- batch-6/scenarios.md
- batch-6/changes.md (User Report verbatim + Root Cause mechanism + Code Changes per-file WHY)
- batch-6/review.md
- batch-6/test-report.md
- batch-6/screenshots/README.md if no UI screenshot is needed
- batch-6/independent-validation.md placeholder for validator
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for non-trivial autonomous choices.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-6 <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-6[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
