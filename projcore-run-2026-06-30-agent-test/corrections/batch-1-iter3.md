<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-1 Correction Iteration 3: Make package test scripts Corepack-safe

Batch ID: batch-1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R10, R12
Lifecycle: pre-live — Deferral policy: OFF.

Estimated duration: SHORT — 8min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): routine
  Mode chord: codex effort low
  Validator topology: 2-agent (validator=codex55)
  Why: targeted script correction.

Current evidence:
- `corepack pnpm run build` passes.
- `corepack pnpm run test` fails because package-level `test` scripts call bare `pnpm run build`, and this machine exposes pnpm only through `corepack pnpm`.

Required correction:
- Update package-level test scripts in `apps/*/package.json` and `packages/*/package.json` so they do not rely on bare `pnpm`.
- Preferred small fix: set each package `"test"` script to `corepack pnpm run build`.
- Run:

```bash
corepack pnpm run build
corepack pnpm run test
bash scripts/doctor.sh
```

- Update `projcore-run-2026-06-30-agent-test/batch-1/changes.md` and `test-report.md`.

Scope:
- Only fix package-level test scripts and evidence docs.
- Do not implement DB schema, runner logic, gate execution, Angular screens, or unrelated features.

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

