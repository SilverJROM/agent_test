<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-5b Validator: Run launcher and result detail views

Batch ID: batch-5b
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R7, R8, R9, R12
North-star anchors: local-first web app; operational dashboard; deterministic execution; mobile visual proof
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 25min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: Claude thinking marker none; inspect thoroughly but keep validation bounded.
  Validator topology: 2-agent (validator=opus)
  Why: independent UI/API integration validation with screenshot evidence.

Context (from context-handoff.md):
B5a delivered the Angular authenticated dashboard shell. B5b adds a run launcher and run detail/attempt panel backed by `POST /api/runs/execute` and `GET /api/runs/:runId/attempts`.
Coordinator pre-check found one mobile overflow issue; implementer fixed it in scoped correction `batch-5b-c1` and refreshed screenshots.
Current screenshots: `projcore-run-2026-06-30-agent-test/batch-5b/screenshots/desktop-launcher-detail.png` and `mobile-launcher-detail.png`.

Requirements section (verbatim from og-requirements.md):
"R7. Run Execution And Verification"
"R8. Persistent Results Memory"
"R9. Web UI"
"R12. Future Cloudflare Portability"

Observed (current state to validate):
- `apps/web` has new API client/types for run execution and attempts.
- `AppComponent` has launcher state, execution flow, selectable recent runs, and attempt detail display.
- `dashboard-view-model.ts` has launcher validation/request helpers and verifier summary helpers.
- B5b artifacts exist under `projcore-run-2026-06-30-agent-test/batch-5b/`.

Expected (acceptance criteria):
- Independently validate B5b against the brief:
  - authenticated launcher uses active model/gate dropdowns;
  - optional settings map to `maxAttempts`, `runnerTimeoutMs`, and `keepWorkspace`;
  - launcher uses `ApiClientService.executeRun()` and does not shell out or invoke model runtimes directly;
  - successful execution response selects the returned run and displays run detail/attempt rows;
  - selecting a persisted recent run loads attempts via `/api/runs/:runId/attempts`;
  - desktop and mobile screenshots are visually acceptable, with no clipped run id in mobile detail heading.
- Run independent checks:
  - `corepack pnpm --filter @agent-test/web run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `bash scripts/doctor.sh`
- Inspect for scope creep:
  - no backend route contract changes;
  - no runner/gate/Kloo/model runtime changes;
  - no B5a artifact changes except callback/progress history;
  - no advanced filters/reports from B5c/B6.
- Inspect for banned work-postponement markers in the touched source/artifact files.
- Write independent findings to `projcore-run-2026-06-30-agent-test/batch-5b/independent-validation.md` or append a validator section there.

Likely files:
- apps/web/src/app/api-client.service.ts
- apps/web/src/app/api-types.ts
- apps/web/src/app/app.component.ts
- apps/web/src/app/app.component.html
- apps/web/src/app/dashboard-view-model.ts
- apps/web/src/app/dashboard-view-model.test.ts
- apps/web/src/styles.css
- projcore-run-2026-06-30-agent-test/batch-5b/*

Scope:
- Validate only. Do not edit application code.
- You may write/update only the B5b independent validation artifact if needed.
- If validation fails, emit `REPRO-STILL-PRESENT` with exact file/line and command evidence.
- If validation passes, emit `REPRO-CLEARED-ON-LOCAL` with concise evidence.

Plan handshake protocol (MANDATORY before implementation):
1. Read this brief in full. Read referenced files.
2. Emit WORKING as your first callback, then validate.
3. Do not implement fixes.
4. Reply with terminal validator state when validation is complete.

Required artifacts:
- batch-5b/independent-validation.md updated with independent validator evidence.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-5b <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-5b[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
