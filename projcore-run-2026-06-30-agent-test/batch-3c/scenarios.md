# Batch-3c Scenarios

## Proof obligations
- [x] R5: Gate 5 includes medium rule-module tests for Lucky 9 core and Pusoy Dos rules.
- [x] R5: Gate 6 includes complex table/workflow tests for Lucky 9 table and Pusoy Dos table.
- [x] R5: Fixtures include prompts, seed target files, and locked verifiers.
- [x] R5: No old generated implementation files are imported.
- [x] R4: All four Cards manifests load through `loadGateManifests` without backend code changes.
- [x] R4: Manifests define tasks, allowed paths, protected paths, verifier commands, max attempts, cleanup behavior, difficulty, and tags.
- [x] Scope guard: no API/DB/runner/UI/report/Cloudflare work; no engine changes beyond package tests.

## Executed scenarios
- `packages/gates/src/index.test.ts` verifies six built-in manifests (Gate 0/1 + four Cards packs).
- `packages/gates/src/index.test.ts` verifies Cards manifest policy: `allowedPaths: ["src"]`, protected segment paths, `node locked-verifier/verify.mjs`, Gate 5 max attempts 3, Gate 6 max attempts 4, `on-success` cleanup, `stopOnFailure: true`.
- `packages/gates/src/index.test.ts` verifies required fixture files exist per Cards gate.
- `packages/gates/src/index.test.ts` verifies each Cards locked verifier fails deterministically against incomplete seeds with assertion/error output.
- `packages/gates/fixtures/cards-lucky9-gate5-core/locked-verifier/verify.mjs` asserts Lucky 9 card values, hand totals mod 10, and hand comparison.
- `packages/gates/fixtures/cards-pusoydos-gate5-rules/locked-verifier/verify.mjs` asserts Pusoy Dos rank/suit order, single/pair comparison, and invalid hand rejection.
- `packages/gates/fixtures/cards-lucky9-gate6-table/locked-verifier/verify.mjs` asserts deterministic Lucky 9 table deal/evaluate/winner/tie/post-finish rejection/immutable summary.
- `packages/gates/fixtures/cards-pusoydos-gate6-table/locked-verifier/verify.mjs` asserts Pusoy Dos table first-lead 3♣, turn order, pass reset, finish order, and invalid play rejection.