<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-6-c1: Add reports UI/export surface required by R9

Batch ID: batch-6-c1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R8, R9, R10, R12
North-star anchors: persistent results memory; reports UI; Cloudflare-ready API/UI boundary
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 25min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=opus)
  Why: correction closes R9 Q0 gap by exposing report exports in the authenticated UI/API.

Context (from context-handoff.md):
B6 implemented pure report helpers in `@agent-test/report`, strengthened doctor, smoke, README/docs, and Opus validated them. Coordinator Q0 review found one gap: R9 says the UI screens must include reports. The dashboard currently has launcher, models, runners, gates, recent runs, and run detail, but no Reports UI.

Requirements section (verbatim from og-requirements.md):
"R8. Persistent Results Memory"
"R9. Web UI"
"R10. Installability And Friend-Friendly Use"
"R12. Future Cloudflare Portability"

Observed (current state):
- `packages/report` can generate markdown, CSV, and JSON from core records.
- API routes expose runs/attempts but no report export endpoint.
- Angular dashboard does not show a Reports panel or export controls.
- `apps/web/src/app/api-client.service.ts` has no report call.

Expected (acceptance criteria):
- Add an authenticated API report export endpoint backed by `@agent-test/report`:
  - route should be under `/api/reports` or similarly obvious;
  - support `format=markdown|csv|json`;
  - gather current runs, attempts, models, gates, and runners from repositories;
  - return report content and metadata in JSON so the existing Angular fetch wrapper can consume it;
  - reject unsupported formats with 400.
- Add a Reports section/panel to the Angular dashboard:
  - visible to authenticated users;
  - format dropdown for Markdown, CSV, JSON;
  - Generate/Refresh report action;
  - summary/metadata of generated format and length;
  - preview in a fixed-height text area/pre block with wrap/scroll;
  - copy/download controls are optional if simple, but do not depend on browser-only APIs in tests;
  - loading/error/empty states fit mobile.
- Add focused tests:
  - API test for authenticated report export, unsupported format, and auth failure inherited from `/api`;
  - frontend view-model or component helper tests for report state/format labels if helpers are added;
  - existing full tests must pass.
- Update docs/artifacts minimally:
  - README should mention the dashboard Reports panel, not just package helpers.
  - B6-c1 artifacts under `projcore-run-2026-06-30-agent-test/batch-6-c1/`.
- Preserve commands:
  - `corepack pnpm --filter @agent-test/api run test`
  - `corepack pnpm --filter @agent-test/web run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `corepack pnpm run doctor`
  - `corepack pnpm run smoke:local`

Likely files:
- apps/api/package.json
- apps/api/src/main.ts
- apps/api/src/main.test.ts
- apps/web/src/app/api-types.ts
- apps/web/src/app/api-client.service.ts
- apps/web/src/app/app.component.ts
- apps/web/src/app/app.component.html
- apps/web/src/app/dashboard-view-model.ts
- apps/web/src/app/dashboard-view-model.test.ts
- apps/web/src/styles.css
- README.md
- projcore-run-2026-06-30-agent-test/batch-6-c1/*
- projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-6-c1-reports-ui.md

Scope:
- Implement only the Reports UI/export correction. No runner/gate/Kloo/model/provider calls. No new gate packs. No Cloudflare deploy.
- Prefer reusing `@agent-test/report` in API. Do not duplicate report export logic in Angular.
- Keep UI operational/dense; no marketing layout.
- Do not disturb existing launcher/filter/run-detail behavior.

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
- batch-6-c1/scenarios.md
- batch-6-c1/changes.md
- batch-6-c1/review.md
- batch-6-c1/test-report.md
- batch-6-c1/screenshots/README.md if no screenshot is feasible
- batch-6-c1/independent-validation.md placeholder
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-6-c1 <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-6-c1[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
