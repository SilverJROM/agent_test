<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-5b Correction 1: Fix mobile run-detail header overflow

Batch ID: batch-5b-c1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R7, R8, R9, R12
North-star anchors: local-first web app; operational dashboard; deterministic execution; mobile visual proof
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 15min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): medium
  Mode chord: codex effort medium · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=opus)
  Why: narrow visual correction after coordinator screenshot review.

Context (from context-handoff.md):
B5b implementation is functionally complete and required commands were green. Desktop screenshot is acceptable.
Coordinator visual pre-check found the mobile screenshot clips the selected run id in the `Run detail` section header at the right edge.
Current screenshot: `projcore-run-2026-06-30-agent-test/batch-5b/screenshots/mobile-launcher-detail.png`.

Requirements section (verbatim from og-requirements.md):
"R7. Run Execution And Verification"
"R8. Persistent Results Memory"
"R9. Web UI"
"R12. Future Cloudflare Portability"

Observed (current state):
- `Run detail` heading uses a right-side selected run id.
- On mobile, `run-b5b-screenshot` is clipped at the right edge instead of wrapping or fitting cleanly.

Expected (acceptance criteria):
- Fix the mobile run-detail header so the selected run id never clips/overflows.
- Prefer a CSS/template adjustment that wraps, stacks, or truncates professionally while preserving desktop readability.
- Recapture desktop and mobile screenshots after the fix.
- Rerun `corepack pnpm --filter @agent-test/web run test`, `corepack pnpm run build`, `corepack pnpm run test`, and `bash scripts/doctor.sh`.
- Update B5b artifacts/test report if needed.
- Do not change backend contracts, runner behavior, gate behavior, report exports, filters, B5a artifacts, or Kloo/model runtime behavior.

Likely files:
- apps/web/src/app/app.component.html
- apps/web/src/styles.css
- projcore-run-2026-06-30-agent-test/batch-5b/*

Scope:
- Implement only the mobile header overflow correction and evidence refresh.
- Surgical only. No unrelated UI redesign.
- Robust visual proof required: screenshot should show the run id not clipped on mobile.

Plan handshake protocol (MANDATORY before implementation):
1. Read this brief in full. Read referenced files.
2. Reply with PROPOSED: mechanism-level diagnosis + planned files + risks + estimate confirmation.
3. Confirm or counter-propose the effort tier (one-line "why"). Higher wins on conflict.
4. End reply with: STATUS: PROPOSED — <one-line approach> · complexity: <confirmed-or-counter> · why: <one line>.
5. Wait for projcore APPROVED-PLAN before writing code.
6. If REVISE-PLAN returned, address gaps, re-emit STATUS: PROPOSED.

After APPROVED-PLAN:
7. Implement at the agreed mode chord.
8. Reply with STATUS: DONE — <one-line summary> when screenshots and required commands are green.

Required artifacts:
- batch-5b/scenarios.md
- batch-5b/changes.md
- batch-5b/review.md
- batch-5b/test-report.md
- batch-5b/screenshots/
- batch-5b/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md if a new non-trivial autonomous call is made; otherwise update existing B5b decision only if needed.

---

## Streaming-order mandate (root cause of pre-v4 stalls — JROM 2026-06-06 panel-locked)

**Your first tool call in every reply MUST be the `callbacks.md` append (via the helper below). Not the first sentence — the first TOOL CALL, BEFORE any prose tokens stream.** This is a buffer-flush guarantee: if your session is interrupted between prose-streaming and the tool call, the callback never lands and projcore stalls. Append first, prose after.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write `>>` redirection — the helper validates role/state/note and locks atomically:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh implementer batch-5b-c1 <STATE> "<note>"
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
grep -E '^\[projcore ACK\][[:space:]]+implementer[[:space:]]+batch-5b-c1[[:space:]]+RECEIVED' "$PROJCORE_CALLBACKS_FILE"
```
If a matching line exists — **STOP emitting callbacks for this batch.** Coordinator has received your state.

## Optional pane-STATUS echo (human-readable mirror only)

End your reply with `STATUS: <STATE> — <same short note>` for human/transcript readability. The pane STATUS is NOT in the detection path — projcore reads the callback file. If pane STATUS state ≠ callback STATE, callback wins (debug-logged, not surfaced to JROM).
