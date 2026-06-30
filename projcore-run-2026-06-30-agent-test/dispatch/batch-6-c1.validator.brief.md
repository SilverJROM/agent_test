<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-6-c1 Validator: Reports API and dashboard panel correction

Batch ID: batch-6-c1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R8, R9, R10, R12
North-star anchors: reports UI; persistent results memory; authenticated API boundary
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 20min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: Claude Opus validation; inspect thoroughly but keep validation bounded.
  Validator topology: 2-agent (validator=opus)
  Why: final correction validates R9 reports UI, API contract, screenshots, and no scope regression.

Context (from context-handoff.md):
Coordinator reopened B6 because R9 requires a reports UI. `batch-6-c1` implemented authenticated `GET /api/reports?format=markdown|csv|json`, an Angular Reports panel, focused API/web tests, README mention, and desktop/mobile screenshots.
Implementation commits:
- `0f17f7b` [batch-6-c1] Add reports API and dashboard panel
- `6867a1e` [batch-6-c1] Record implementation commit hash
Coordinator prechecks passed:
- `corepack pnpm --filter @agent-test/api run test` PASS (6/6)
- `corepack pnpm --filter @agent-test/web run test` PASS (14/14)
- `corepack pnpm run build && corepack pnpm run test && corepack pnpm run doctor && corepack pnpm run smoke:local` PASS
Temp screenshot servers on ports 3317/4317 were stopped; generated Angular output was removed.

Requirements section (verbatim from og-requirements.md):
"R8. Persistent Results Memory"
"R9. Web UI"
"R10. Installability And Friend-Friendly Use"
"R12. Future Cloudflare Portability"

Expected validation:
- Validate correction acceptance:
  - API report endpoint is authenticated, rejects unsupported formats, delegates formatting to `@agent-test/report`, gathers repositories, and returns JSON metadata/content;
  - Angular dashboard has a Reports section with format dropdown, Generate/Refresh action, metadata, preview, loading/error/empty states;
  - desktop/mobile screenshots show the Reports panel usable and not clipped;
  - tests cover API route and frontend report helpers;
  - no runner/gate/provider/Kloo/OpenRouter/llama.cpp/Cloudflare runtime changes.
- Run independent checks:
  - `corepack pnpm --filter @agent-test/api run test`
  - `corepack pnpm --filter @agent-test/web run test`
  - `corepack pnpm run build`
  - `corepack pnpm run test`
  - `corepack pnpm run doctor`
  - `corepack pnpm run smoke:local`
- Inspect screenshots:
  - `projcore-run-2026-06-30-agent-test/batch-6-c1/screenshots/desktop-reports-panel.png`
  - `projcore-run-2026-06-30-agent-test/batch-6-c1/screenshots/mobile-reports-panel.png`
- Inspect policy markers in touched source/artifacts.
- Clean generated `apps/web/.angular` and `apps/web/dist-test` if your validation recreates them.
- Update only `projcore-run-2026-06-30-agent-test/batch-6-c1/independent-validation.md`.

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

Scope:
- Validate only. Do not edit application code.
- You may update only `batch-6-c1/independent-validation.md` and clean generated validation output if created.
- If validation fails, emit `REPRO-STILL-PRESENT` with exact evidence.
- If validation passes, emit `REPRO-CLEARED-ON-LOCAL` with concise evidence.

Required artifacts:
- batch-6-c1/independent-validation.md updated with independent validator evidence.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-6-c1 <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-6-c1[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
