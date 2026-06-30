<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-5b: Run launcher and result detail views

Batch ID: batch-5b
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R7, R8, R9, R12
North-star anchors: local-first web app; operational dashboard; deterministic execution; runner/gate boundary
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 35min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=opus)
  Why: user-visible Angular state plus authenticated execution API integration.

Context (from context-handoff.md):
Backend metadata/auth/run execution are verified. `POST /api/runs/execute` creates a run, executes selected model/gate through the model's runner, persists attempts, and returns `{ run, attempts }`.
B5a converted `apps/web` into an Angular 19 authenticated dashboard with API base persistence, metadata lists, and live auth smoke proof.
B5b is only launcher/detail. B5c owns roster/history filters and latest pass/fail summaries. B6 owns exports/docs/e2e polish.

Requirements section (verbatim from og-requirements.md):
"R7. Run Execution And Verification"
"R8. Persistent Results Memory"
"R9. Web UI"
"R12. Future Cloudflare Portability"

Observed (current state):
- `apps/web/src/app/api-client.service.ts` can fetch auth status, login/logout, and dashboard lists only.
- `apps/api/src/main.ts` exposes authenticated `POST /api/runs/execute`, `GET /api/runs`, `GET /api/attempts`, and `GET /api/runs/:runId/attempts`.
- `apps/web/src/app/app.component.html` shows recent runs in a table but has no run launcher, no selected run detail, and no attempt summary panel.

Expected (acceptance criteria):
- Add an authenticated run launcher to the dashboard using existing model and gate data:
  - dropdown/select controls for active model and active gate;
  - optional settings controls for max attempts, runner timeout milliseconds, and keep workspace;
  - disabled states when metadata is loading, no active model/gate exists, or a run is executing;
  - clear validation/error text for missing model/gate and failed execution.
- Wire the launcher to `POST /api/runs/execute` through `ApiClientService`. Use the API response shape `{ run, attempts }`.
- After execution:
  - refresh dashboard run history;
  - select the returned run;
  - show a detail panel with run id, model, gate, status, duration, artifact path when present, and error when present;
  - show attempt rows with attempt number, status, duration, exit code, verifier summary, changed/protected/outside files counts, and concise log/error text when present.
- Recent run rows must be clickable/selectable and must load/display attempts via `GET /api/runs/:runId/attempts` when the run was not just executed.
- UI must remain dense and operational, responsive on mobile and desktop, with no marketing hero and no decorative background.
- Frontend must not shell out or invoke model runtimes directly. It only calls API endpoints.
- Preserve existing commands: `corepack pnpm --filter @agent-test/web run test`, `corepack pnpm run build`, `corepack pnpm run test`, and `bash scripts/doctor.sh` must pass.
- Add focused tests for the launcher/detail view-model behavior or API client behavior.
- Create B5b artifacts under `projcore-run-2026-06-30-agent-test/batch-5b/`.

Likely files:
- apps/web/src/app/api-client.service.ts
- apps/web/src/app/api-types.ts
- apps/web/src/app/app.component.ts
- apps/web/src/app/app.component.html
- apps/web/src/app/dashboard-view-model.ts
- apps/web/src/app/*.test.ts
- apps/web/src/styles.css
- projcore-run-2026-06-30-agent-test/batch-5b/*
- projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-5b-run-launcher.md

Scope:
- Implement only B5b. No advanced roster/history filters, no latest pass/fail summary filters, no report export, no backend schema migration, no Kloo/model runtime changes.
- This is ONE vertical slice: authenticated user can launch a configured run through the API and inspect the returned/persisted attempts.
- Do not change backend route contracts unless a compile-breaking mismatch is proven; if needed, ask with `NEEDS-INFO`.
- Surgical only. No "while I'm in here" scope creep.
- Robust polled assertions, not one-shot checks. Assert the OUTCOME, never just that an action fired.
- Escape valve: if browser screenshot capture is infeasible, document it and keep deterministic build/unit evidence.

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
- batch-5b/scenarios.md
- batch-5b/changes.md (User Report verbatim + Root Cause mechanism + Code Changes per-file WHY)
- batch-5b/review.md
- batch-5b/test-report.md
- batch-5b/screenshots/ (include desktop/mobile launcher-detail screenshots if feasible; otherwise document why validator must capture them)
- batch-5b/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for any non-trivial autonomous call (if none, state explicitly: "Autonomous decisions: none").

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-5b <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-5b[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
