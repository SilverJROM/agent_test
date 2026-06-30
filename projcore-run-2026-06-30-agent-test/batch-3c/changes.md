# Batch-3c Changes

## User Report (verbatim from brief)

"Batch-3c Correction Iteration 1: fix Cards verifier contradictions from known-good probe"

## Root Cause (mechanism-level)

Initial B3c Cards verifiers contained internally inconsistent expectations: Lucky 9 compare cases contradicted modulo hand values, Lucky 9 Gate 6 deck order conflicted with the manifest first-two/next-two deal rule, and Pusoy Dos Gate 6 treated a valid rank-beating play as weaker. These contradictions let package tests pass on incomplete seeds but rejected rule-correct known-good implementations in the independent temp-copy probe.

## Code Changes

- `packages/gates/fixtures/cards-lucky9-gate5-core/manifest.json` — Added Gate 5 Lucky 9 core manifest with `src` allowed path, protected verifier/fixture segments, verifier command, max attempts 3, and on-success cleanup.
- `packages/gates/fixtures/cards-lucky9-gate5-core/package.json` — Added ESM module type so verifier can import incomplete seed stubs.
- `packages/gates/fixtures/cards-lucky9-gate5-core/src/lucky9-core.js` — Added intentionally incomplete seed exports for card value, hand value, and hand comparison.
- `packages/gates/fixtures/cards-lucky9-gate5-core/locked-verifier/verify.mjs` — Added deterministic Lucky 9 core rule assertions; correction iter1 fixed compare expectations so equal modulo values draw and `[3,2]` correctly beats `[A,9]`.
- `packages/gates/fixtures/cards-pusoydos-gate5-rules/manifest.json` — Added Gate 5 Pusoy Dos rules manifest with the same path/cleanup policy and max attempts 3.
- `packages/gates/fixtures/cards-pusoydos-gate5-rules/package.json` — Added ESM module type for seed imports.
- `packages/gates/fixtures/cards-pusoydos-gate5-rules/src/pusoydos-rules.js` — Added incomplete seed exports for single/pair comparison and hand validation.
- `packages/gates/fixtures/cards-pusoydos-gate5-rules/locked-verifier/verify.mjs` — Added deterministic rank/suit order, single/pair compare, and invalid pair rejection assertions.
- `packages/gates/fixtures/cards-lucky9-gate6-table/manifest.json` — Added Gate 6 Lucky 9 table manifest with max attempts 4 and table workflow prompt contract.
- `packages/gates/fixtures/cards-lucky9-gate6-table/package.json` — Added ESM module type for table seed imports.
- `packages/gates/fixtures/cards-lucky9-gate6-table/src/lucky9-table.js` — Added incomplete `createLucky9Table` seed stub.
- `packages/gates/fixtures/cards-lucky9-gate6-table/fixtures/deck.json` — Added verifier-only deterministic deck orders; correction iter1 reordered `deckOrder` to `[A♠,5♣,9♥,5♦]` so player=6 and banker=4 under first-two-to-player/next-two-to-banker dealing.
- `packages/gates/fixtures/cards-lucky9-gate6-table/locked-verifier/verify.mjs` — Added table workflow assertions for deal order, evaluate winner/tie, post-finish rejection, and immutable round summary; expectations now match the manifest deal rule.
- `packages/gates/fixtures/cards-pusoydos-gate6-table/manifest.json` — Added Gate 6 Pusoy Dos table manifest with max attempts 4 and turn/pass/finish prompt contract.
- `packages/gates/fixtures/cards-pusoydos-gate6-table/package.json` — Added ESM module type for table seed imports.
- `packages/gates/fixtures/cards-pusoydos-gate6-table/src/pusoydos-table.js` — Added incomplete `createPusoyDosTable` seed stub.
- `packages/gates/fixtures/cards-pusoydos-gate6-table/fixtures/scenario.json` — Added verifier-only deterministic player hands and turn sequence inputs.
- `packages/gates/fixtures/cards-pusoydos-gate6-table/locked-verifier/verify.mjs` — Added table workflow assertions for 3♣ opening lead, turn order, pass reset, finish order, and invalid play rejection; correction iter1 accepts Bob `4♦` over `3♣`, moves weaker rejection to Alice `5♥` vs `7♣`, and finishes Carol after `8♥`.
- `projcore-run-2026-06-30-agent-test/batch-3c/known-good-probe.sh` — Added implementer temp-copy known-good probe script used to verify all four Cards verifiers accept rule-correct patched `src/` implementations.
- `packages/gates/src/index.test.ts` — Extended built-in manifest count to six and added Cards manifest policy, file existence, and verifier failure probe tests.
- `projcore-run-2026-06-30-agent-test/batch-3c/scenarios.md` — Recorded B3c scenario contract and proof obligations.
- `projcore-run-2026-06-30-agent-test/batch-3c/test-report.md` — Recorded required verification command results.
- `projcore-run-2026-06-30-agent-test/batch-3c/review.md` — Recorded local self-review against scope and requirements.
- `projcore-run-2026-06-30-agent-test/batch-3c/screenshots/not-applicable.md` — Recorded that screenshots are not applicable for fixture-only work.
- `projcore-run-2026-06-30-agent-test/batch-3c/independent-validation.md` — Recorded local validation evidence for projcore validator handoff.
- `projcore-run-2026-06-30-agent-test/decisions/2026-06-30-batch-3c-cards-cleanroom.md` — Logged seed API and verifier contract decisions.

## Commits

- Pending commit on `main` @ `9f5cbf7` base.

## Standing Rules (if discovered)

Cards cleanroom fixtures must keep game behavior contracts in locked verifiers and prompts; seed files remain intentionally incomplete stubs until an agent attempt solves them.

## Verification

- Build: PASS (`corepack pnpm run build`)
- Type-check: PASS (`corepack pnpm --filter @agent-test/gates run build`)
- Package tests: PASS (`corepack pnpm --filter @agent-test/gates run test` — 15/15)
- Full tests: PASS (`corepack pnpm run test`)
- Doctor: PASS (`bash scripts/doctor.sh`)
- DEV deploy: localhost only; fixture-only change with no app deployment.
- Smoke verify:
  - CLI: `corepack pnpm --filter @agent-test/gates run test` / Exit code: 0 / Output asserts: 15 gates tests passed including four Cards manifest/load/file/verifier-failure probes.

## Bug Reproductions (if bug fixes)

- Validator repro: independent temp-copy known-good probe failed on three Cards verifiers before correction; after correction `bash projcore-run-2026-06-30-agent-test/batch-3c/known-good-probe.sh` reports `PASS=4 FAIL=0`.

## Caveats

- Locked verifiers define the seed export API contract documented in each manifest prompt; no solved implementations ship in seeds.
- Pusoy Dos Gate 6 opening-lead rule applies once per game; later leads after pass-reset do not require 3♣.