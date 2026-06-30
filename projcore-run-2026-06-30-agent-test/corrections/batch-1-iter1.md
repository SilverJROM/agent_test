<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-1 Correction Iteration 1: Fix TypeScript scaffold coherence

Batch ID: batch-1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R10, R12
Lifecycle: pre-live — Deferral policy: OFF.

Estimated duration: SHORT — 10min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): routine
  Mode chord: codex effort low
  Validator topology: 2-agent (validator=codex55)
  Why: targeted correction from validator finding.

Validator finding:
`tsconfig.base.json` includes `"types": ["node"]`, but no package manifest declares `@types/node`. Clean compiler check fails:

```text
error TS2688: Cannot find type definition file for 'node'.
```

Required correction:
- Make the TypeScript scaffold build-coherent.
- Preferred small fix: add `@types/node` to the root `devDependencies`.
- Rerun at least:

```bash
npx --yes -p typescript@5.6.3 -p @types/node@22 tsc -p packages/core/tsconfig.json --pretty false
```

- If `pnpm` is now available, also run `pnpm install` and `pnpm run build`; otherwise note pnpm remains unavailable.
- Update `projcore-run-2026-06-30-agent-test/batch-1/changes.md` and `test-report.md` with correction evidence.
- Emit DONE when complete.

Scope:
- Only fix this TS2688 scaffold coherence issue.
- Do not implement DB schema, runner logic, gate execution, Angular screens, or unrelated cleanup.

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

