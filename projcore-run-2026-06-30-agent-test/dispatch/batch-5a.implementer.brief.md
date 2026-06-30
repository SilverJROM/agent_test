<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-5a: Angular authenticated dashboard shell with metadata lists

Batch ID: batch-5a
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R3, R9, R10, R11, R12
North-star anchors: local-first web app; operational dashboard; no real model calls from UI; future CF boundary
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 35min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=opus)
  Why: frontend framework conversion plus API/auth integration.

Context (from context-handoff.md):
Backend metadata/auth/run execution are verified. `apps/api` exposes `/api/auth/status`, `/api/auth/login`, `/api/auth/logout`, `/api/models`, `/api/runners`, `/api/gates`, `/api/runs`.
`apps/web` is currently only a TypeScript placeholder and must become a real Angular local UI.
B5 was split: B5a = Angular/auth metadata shell; B5b = run launcher/result details; B5c = filters/latest summaries.

Requirements section (verbatim from og-requirements.md):
"R1. Local-First Agent Test App"
"R3. Configurable Model/Agent Roster"
"R9. Web UI"
"R10. Installability And Friend-Friendly Use"
"R11. Simple Local Auth"
"R12. Future Cloudflare Portability"

Observed (current state):
- `apps/web/src/main.ts` logs a placeholder message.
- `apps/web/package.json` only compiles TypeScript; no Angular runtime exists.
- `scripts/start.sh` starts `@agent-test/web` and `@agent-test/api` in parallel, so the web package dev script must actually serve a UI.

Expected (acceptance criteria):
- Replace the web placeholder with a real Angular app. Use the smallest maintainable Angular setup that builds and serves locally through `apps/web` scripts.
- Preserve monorepo scripts: `corepack pnpm --filter @agent-test/web run build`, `corepack pnpm --filter @agent-test/web run test`, `corepack pnpm run build`, `corepack pnpm run test`, and `bash scripts/doctor.sh` must pass.
- Web dev script must bind using `AGENT_TEST_BIND_HOST` and `AGENT_TEST_WEB_PORT` defaults when possible, so `scripts/start.sh` remains the local/LAN entry point.
- UI must be an operational dashboard, not a landing page. First screen after login shows:
  - header with app name `agent_test`, API connection/status, and logout action;
  - local login form when unauthenticated;
  - configurable API base field that works for localhost and LAN use and is persisted locally;
  - summary counts for models/runners/gates/runs;
  - readable lists/tables for models, runners, gates, and recent runs using real API responses;
  - loading, empty, and error states.
- Normal UI use must not require manual file editing.
- Frontend must never shell out or invoke real models. It only calls API endpoints.
- Keep run launcher/actions, result detail drilldown, advanced filters, and report exports out of B5a; those are B5b/B5c/B6.
- Add focused frontend tests or build-time checks appropriate to the chosen Angular setup.
- Create B5a artifacts under `projcore-run-2026-06-30-agent-test/batch-5a/`.

Likely files:
- apps/web/package.json
- apps/web/angular.json or equivalent Angular build config
- apps/web/src/main.ts
- apps/web/src/index.html
- apps/web/src/styles.css
- apps/web/src/app/*
- apps/web/tsconfig*.json
- package.json / pnpm-lock.yaml if dependency scripts change
- scripts/start.sh only if required to keep dev serving correct

Scope:
- Implement only B5a. No run execution button, no result detail page, no report export, no Kloo/model runtime changes.
- This is ONE vertical slice: Angular app starts/builds and authenticated users can view metadata lists.
- Do not change backend route contracts unless a build-blocking mismatch is proven; if needed, ask with `NEEDS-INFO`.
- Surgical only. No "while I'm in here" scope creep.
- UI should be practical and dense: restrained operational dashboard, no marketing hero, no decorative orbs, no nested cards.
- Text must fit in mobile and desktop layouts; use stable dimensions and responsive tables/lists.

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
- batch-5a/scenarios.md
- batch-5a/changes.md (User Report verbatim + Root Cause mechanism + Code Changes per-file WHY)
- batch-5a/review.md
- batch-5a/test-report.md
- batch-5a/screenshots/ (include screenshot if you can produce one; otherwise document why validator must capture it)
- batch-5a/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for framework/build autonomous choices.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-5a <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-5a[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
