# Batch-3c Test Report

## Commands

- PASS: `corepack pnpm --filter @agent-test/gates run build`
- PASS: `corepack pnpm --filter @agent-test/gates run test` (15/15)
- PASS: `corepack pnpm run build`
- PASS: `corepack pnpm run test`
- PASS: `bash scripts/doctor.sh`

## Known-Good Temp-Copy Probe (Correction Iteration 1)

- PASS: `bash projcore-run-2026-06-30-agent-test/batch-3c/known-good-probe.sh`
- PASS: `cards-lucky9-gate5-core` — rule-correct compare implementation accepted
- PASS: `cards-pusoydos-gate5-rules` — rule-correct rules implementation accepted
- PASS: `cards-lucky9-gate6-table` — rule-correct first-two/next-two table implementation accepted
- PASS: `cards-pusoydos-gate6-table` — rule-correct table workflow implementation accepted
- Summary: `PASS=4 FAIL=0` (patched implementations written only under `/tmp/agent-test-b3c-known-good-*`)

## Targeted Coverage

- PASS: `loadGateManifests` discovers six built-in fixtures (Gate 0, Gate 1, four Cards packs).
- PASS: Cards Gate 5 manifests use max attempts 3; Gate 6 manifests use max attempts 4.
- PASS: Cards manifests use `allowedPaths: ["src"]` and protect `manifest.json`, `locked-verifier`, `fixtures`, `package.json`.
- PASS: Cards manifests use verifier command `node locked-verifier/verify.mjs` with `cleanupBehavior: on-success` and `stopOnFailure: true`.
- PASS: Required fixture files exist for all four Cards gates.
- PASS: Each Cards locked verifier fails deterministically against incomplete seeds with assertion/error output.
- PASS: Lucky 9 Gate 5 compare expectations align with modulo hand values.
- PASS: Lucky 9 Gate 6 deck fixture aligns with first-two-to-player/next-two-to-banker dealing.
- PASS: Pusoy Dos Gate 6 weaker-play rejection uses a truly weaker single (`5♥` vs `7♣`).
- PASS: Prior B3b workspace/verifier/path tests remain green (11 existing tests).