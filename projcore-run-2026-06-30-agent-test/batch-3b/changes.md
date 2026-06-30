# Batch 3b Changes

## Branch: `main`

Cut from `main` @ `961d52f`.

## User Report (verbatim from brief)

"Batch-3b: add isolated workspace/verifier execution with allowed/protected path checks"

## Root Cause (mechanism-level)

The gates package had manifest loading but no runner-agnostic execution mechanism for isolated workspace copy, baseline hashing, verifier process execution, changed-file detection, protected/outside path enforcement, or cleanup.

## Code Changes

- `packages/gates/src/index.ts` — Added safe relative path validation so manifest `allowedPaths`, manifest `protectedPaths`, workspace ids, and changed paths reject absolute/traversal/escaping inputs.
- `packages/gates/src/index.ts` — Added `createGateWorkspace`, `snapshotWorkspace`, `detectWorkspaceChanges`, and `classifyWorkspaceChanges` so attempts can copy seeds, hash baselines, detect added/modified/deleted files, and classify edits against manifest path policy.
- `packages/gates/src/index.ts` — Added `runGateVerifierCommands`, `finalizeGateWorkspaceAttempt`, `executeGateVerifierAttempt`, and `cleanupGateWorkspace` so verifier commands run with `spawn`/`shell: false`, timeout/log/result capture, failure classification, and cleanup behavior.
- `packages/gates/src/index.test.ts` — Added package tests for isolated workspace copy, allowed/protected/outside edit outcomes, verifier failure/timeout/log excerpts, cleanup keep behavior, and unsafe path rejection.
- `projcore-run-2026-06-30-agent-test/batch-3b/scenarios.md` — Recorded the B3b scenario contract used for implementation and validation.
- `projcore-run-2026-06-30-agent-test/batch-3b/test-report.md` — Recorded required verification command results and targeted coverage.
- `projcore-run-2026-06-30-agent-test/batch-3b/review.md` — Recorded local self-review against scope and requirements.
- `projcore-run-2026-06-30-agent-test/batch-3b/screenshots/not-applicable.md` — Recorded that screenshots are not applicable for this non-UI package slice.
- `projcore-run-2026-06-30-agent-test/batch-3b/independent-validation.md` — Recorded local validation evidence and handoff note for projcore validator.
- `projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-3b-workspace-verifier.md` — Logged the autonomous package-boundary decision.

## Commits

- `b7206e6` [batch-3b] Add gates workspace verifier execution | scenarios: TS-3B-001..TS-3B-009

## Standing Rules (if discovered)

Future runner adapters must compose the `packages/gates` workspace/verifier primitives instead of shelling out directly or reimplementing allowed/protected path enforcement.

## Verification

- Build: PASS (`corepack pnpm run build`)
- Type-check: PASS (`corepack pnpm --filter @agent-test/gates run build`)
- Package tests: PASS (`corepack pnpm --filter @agent-test/gates run test`)
- Full tests: PASS (`corepack pnpm run test`)
- Doctor: PASS (`bash scripts/doctor.sh`)
- DEV deploy: localhost only; package-level change with no app deployment.
- Smoke verify:
  - CLI: Command: `corepack pnpm --filter @agent-test/gates run test` / Exit code: 0 / Output asserts: 12 gates tests passed, including workspace isolation, path enforcement, verifier failure/timeout, and cleanup behavior.

## Bug Reproductions (if bug fixes)

Not applicable; this is a feature slice.

## Caveats

- [PRE-EXISTING] `project_specs.md` does not include a §14 specialty section. Used the brief and repo package scripts as the authoritative test interface for this batch.
