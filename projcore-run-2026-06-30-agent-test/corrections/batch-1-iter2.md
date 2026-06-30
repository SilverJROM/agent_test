<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-1 Correction Iteration 2: Make pnpm/corepack install path verifiable

Batch ID: batch-1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R10, R12
Lifecycle: pre-live — Deferral policy: OFF.

Estimated duration: SHORT — 10min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): routine
  Mode chord: codex effort low
  Validator topology: 2-agent (validator=codex55)
  Why: targeted foundation correction.

Problem:
- `pnpm` is not installed globally on this machine.
- `corepack` is available.
- For friend-friendly install, root `package.json` should declare `packageManager`, and scripts should use/prepare pnpm via corepack where reasonable.

Required correction:
- Add `packageManager`, e.g. `pnpm@9.15.4`, to root `package.json`.
- Update `scripts/install.sh` so a clean Node/Corepack machine can activate pnpm if `pnpm` is missing.
- Update `scripts/doctor.sh` to report corepack availability and explain/handle pnpm activation clearly.
- Keep `.env.example`, README, and test-report consistent if text changes.
- Run:

```bash
corepack prepare pnpm@9.15.4 --activate
pnpm install
pnpm run build
```

- Update `projcore-run-2026-06-30-agent-test/batch-1/changes.md` and `test-report.md`.

Scope:
- Only improve foundation install/build coherence.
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

