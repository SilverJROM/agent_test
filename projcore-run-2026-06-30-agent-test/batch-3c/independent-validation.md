# Batch-3c Independent Validation

Decision: PASS - REPRO-CLEARED-ON-LOCAL

## Required Commands

- PASS: `corepack pnpm --filter @agent-test/gates run build`
- PASS: `corepack pnpm --filter @agent-test/gates run test` (15/15)
- PASS: `corepack pnpm run build`
- PASS: `corepack pnpm run test`
- PASS: `bash scripts/doctor.sh`

## Correction Recheck

- PASS: Lucky 9 Gate 5 compare assertions now match modulo hand values:
  - `A+8` vs `9+K` expects draw.
  - `3+2` vs `A+9` expects first because values are 5 vs 0.
- PASS: Lucky 9 Gate 6 consistently uses first-two-player/next-two-banker dealing:
  - Manifest prompt states two cards to player, then two to banker.
  - `fixtures/deck.json` produces player 6 / banker 4 under that rule.
  - `tieDeckOrder` produces player 0 / banker 0 under that rule.
- PASS: Pusoy Dos Gate 6 accepts Bob's valid `4 of diamonds` over Alice's `3 of clubs`, then still checks out-of-turn, non-matching, weaker single, pass reset, finish order, and continued-game state.

## Static Checks

- PASS: all four Cards manifests load through `loadGateManifests`.
- PASS: all four Cards manifests use `allowedPaths: ["src"]`.
- PASS: all four Cards manifests protect `manifest.json`, `locked-verifier`, `fixtures`, and `package.json`.
- PASS: all four Cards manifests use verifier command `node locked-verifier/verify.mjs`.
- PASS: Gate 5 manifests use max attempts 3; Gate 6 manifests use max attempts 4.
- PASS: all four manifests use `cleanupBehavior: "on-success"` and `defaultRunPolicy.stopOnFailure: true`.
- PASS: all four seed files are syntactically loadable ES modules and intentionally throw `not implemented`.
- PASS: locked verifiers are self-contained Node scripts with only local and `node:` imports; no network or external npm dependency was found.
- PASS: current package tests prove each verifier fails deterministically against the incomplete seed.
- PASS: no old `/home/agjrom/websites/cards` implementation imports or old generated implementation references were found in the changed fixture/test surface.
- PASS: no solved implementations are present in repo seed files.
- PASS: scope did not add API routes, DB persistence, runner adapters, Angular UI, report export, or Cloudflare behavior.
- PASS: no TODO/FIXME/follow-up/@deprecated deferral markers were found in the changed batch surface.

## Known-Good Probes

- PASS: independent validator temp-copy probe under `/tmp/agent-test-b3c-revalidate-good-rGQNbU`.
  - `cards-lucky9-gate5-core`: status 0, `lucky9-gate5-core: all assertions passed`
  - `cards-pusoydos-gate5-rules`: status 0, `pusoydos-gate5-rules: all assertions passed`
  - `cards-lucky9-gate6-table`: status 0, `lucky9-gate6-table: all assertions passed`
  - `cards-pusoydos-gate6-table`: status 0, `pusoydos-gate6-table: all assertions passed`
- PASS: checked-in reference `projcore-run-2026-06-30-agent-test/batch-3c/known-good-probe.sh`.
  - Summary: `PASS=4 FAIL=0`

## Requirement Decision

- R4: PASS on manifest-backed loading and plug-and-play gate shape.
- R5: PASS on four Cards Gate 5/6 cleanroom fixtures, locked verifiers, incomplete seeds, deterministic seed failure, and known-good temp-copy success.

Autonomous decisions: none.
