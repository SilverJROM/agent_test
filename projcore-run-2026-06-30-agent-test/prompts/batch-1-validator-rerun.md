<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-1 Validator Rerun: Confirm foundation corrections

Batch ID: batch-1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R10, R12
Lifecycle: pre-live — Deferral policy: OFF.

Estimated duration: SHORT — 10min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): routine
  Mode chord: codex effort medium
  Validator topology: validator=codex55
  Why: rerun prior failed B1 checks after focused corrections.

Context:
B1 failed earlier because TypeScript Node types and pnpm/corepack scripts were not coherent. Spark applied corrections. Revalidate B1 only.

Required validation:
- Run:

```bash
corepack pnpm run build
corepack pnpm run test
bash scripts/doctor.sh
```

- Confirm package-level test scripts no longer call bare `pnpm run build`.
- Confirm B1 still has no scope creep into DB schema, runner logic, gate execution, Angular screens, or Cloudflare runtime.
- Update `projcore-run-2026-06-30-agent-test/batch-1/independent-validation.md` with final PASS/FAIL.
- Emit `REPRO-CLEARED-ON-LOCAL` on pass, or `REPRO-STILL-PRESENT` on fail.

Scope:
- Validator only. Do not modify source files except the independent-validation artifact.

---

## Streaming-order mandate

Your first tool call in every reply MUST be the `callbacks.md` append via the helper below. The first tool call BEFORE any prose tokens is mandatory.

## Callback emission — the ONLY sanctioned form

Use the helper:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh <role> <batch-id> <STATE> "<note>"
```

The callback line template is: [projcore callback] <role> <batch-id> STATUS:

## Role-scoped closed enum

```
implementer states: PROPOSED | REVISE-PLAN | WORKING | DONE | BLOCKED | NEEDS-INFO
validator states:   WORKING | REPRO-CONFIRMED | REPRO-FAILED | REPRO-CLEARED-ON-LOCAL | REPRO-STILL-PRESENT | BLOCKED | NEEDS-INFO
```

NEVER emit coordinator-only states: APPROVED-PLAN | GATE-REOPEN | ACK

