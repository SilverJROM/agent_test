<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-5a Validator: Angular authenticated dashboard shell

Batch ID: batch-5a
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R3, R9, R10, R11, R12
North-star anchors: local-first web app; operational dashboard; no real model calls from UI; future CF boundary
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 25min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker think hard
  Validator topology: 2-agent (validator=opus)
  Why: independent validation of Angular framework conversion plus auth/API browser integration.

Context (from context-handoff.md):
B5a implementer replaced the placeholder `apps/web` package with a standalone Angular dashboard shell.
Implementer evidence says web build/test, root build/test, doctor, proxied API smoke, and desktop/mobile screenshots passed.
Do not edit code unless projcore redirects.

Requirements section (verbatim from og-requirements.md):
"R1. Local-First Agent Test App"
"R3. Configurable Model/Agent Roster"
"R9. Web UI"
"R10. Installability And Friend-Friendly Use"
"R11. Simple Local Auth"
"R12. Future Cloudflare Portability"

Observed (current state):
- Web source: `apps/web/*`
- Screenshots: `projcore-run-2026-06-30-agent-test/batch-5a/screenshots/`
- B5a artifacts: `projcore-run-2026-06-30-agent-test/batch-5a/`

Expected (acceptance criteria):
- Validate `apps/web` is a real Angular app, not a placeholder, with buildable Angular config.
- Validate web scripts preserve local startup expectations and use `AGENT_TEST_BIND_HOST` / `AGENT_TEST_WEB_PORT` for dev serving.
- Validate UI implements auth status/login/logout, persisted API base, summary counts, metadata lists for models/runners/gates/recent runs, loading/empty/error states.
- Validate UI only calls API endpoints and does not shell out, call Kloo, call OpenRouter/local models, or add run-launcher behavior.
- Validate the screenshots are readable and show no obvious overlap on desktop/mobile.
- Re-run `corepack pnpm --filter @agent-test/web run test`, `corepack pnpm run build`, `corepack pnpm run test`, and `bash scripts/doctor.sh` if practical.
- Optional but preferred: start API+web locally and smoke `/api/auth/status`, login, and `/api/models` through the web origin. Stop processes afterward.
- If all checks pass, update `batch-5a/independent-validation.md` and emit `REPRO-CLEARED-ON-LOCAL`.
- If a blocking issue exists, emit `REPRO-STILL-PRESENT` with exact evidence.

Likely files:
- apps/web/package.json
- apps/web/angular.json
- apps/web/proxy.conf.cjs
- apps/web/src/app/*
- apps/web/src/styles.css
- projcore-run-2026-06-30-agent-test/batch-5a/*

Scope:
- Validate only. Do not add B5b launcher, filters, reports, backend route changes, or dependency changes.
- If screenshot/browser proof requires temporary tooling, keep it outside repo or clean all generated files before terminal callback.

Plan handshake protocol (MANDATORY before implementation):
1. Read this brief in full. Read referenced files.
2. Reply with WORKING or direct terminal validator state as appropriate.
3. Confirm or counter-propose the effort tier only if materially wrong.
4. End reply with: STATUS: WORKING — <one-line validation start> or terminal state.

Required artifacts:
- Update batch-5a/independent-validation.md with independent validator evidence.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh validator batch-5a <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+validator[[:space:]]+batch-5a[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
