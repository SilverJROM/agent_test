# Batch-3c Correction Iteration 1

Status: REPRO-STILL-PRESENT

## Summary

The build, test, doctor, manifest policy, static import, and deferral checks pass. The batch fails the required independent temp-copy known-good probe because three locked verifier packs contain expectations that contradict their prompts or core game rules.

## Evidence

- PASS: `corepack pnpm --filter @agent-test/gates run build`
- PASS: `corepack pnpm --filter @agent-test/gates run test` (15/15)
- PASS: `corepack pnpm run build`
- PASS: `corepack pnpm run test`
- PASS: `bash scripts/doctor.sh`
- FAIL: rule-correct temp-copy probe under `/tmp/agent-test-b3c-known-good-go7Sub`

## Required Corrections

1. Fix `packages/gates/fixtures/cards-lucky9-gate5-core/locked-verifier/verify.mjs`.

   The verifier contradicts its own Lucky 9 modulo assertions:

   - Line 19 asserts `handValue([A, 9]) === 0`.
   - Lines 23-26 expect `compareHands([A, 8], [9, K]) === "first"`, but both hands have value 9 and should draw under the manifest prompt.
   - Lines 31-34 expect `[A, 9]` to beat `[3, 2]`, but `[A, 9]` has value 0 and `[3, 2]` has value 5.

   Suggested fix: either change those compare fixtures to actually represent 9 beating 8 and 9 beating 5, or change the expected results/messages to match the modulo hand values.

2. Fix `packages/gates/fixtures/cards-lucky9-gate6-table`.

   The manifest prompt and verifier require incompatible deal orders:

   - `manifest.json` line 10 says `deal` consumes the deck as two cards to player, then two to banker.
   - `locked-verifier/verify.mjs` lines 22-25 expect `deckOrder` to produce player 6 and banker 4, which requires alternating cards from the current deck fixture.
   - `locked-verifier/verify.mjs` lines 44-48 expect `tieDeckOrder` to produce 0/0, which requires first-two/next-two dealing from the current tie deck fixture.

   Suggested fix: choose one deal order, update the prompt if needed, and make both `fixtures/deck.json` decks and all verifier expected values match that single rule.

3. Fix `packages/gates/fixtures/cards-pusoydos-gate6-table/locked-verifier/verify.mjs`.

   The verifier expects Bob's 4 of diamonds to be rejected after Alice leads 3 of clubs:

   - Lines 41-47 label 4 of diamonds as a weaker single.
   - In Pusoy Dos ordering, 4 ranks above 3, so it should beat 3 of clubs unless the table prompt defines a different rule.

   Suggested fix: if the intended rule is standard Pusoy Dos ordering, change the rejected play to a truly weaker or non-matching play, or alter the scenario so Bob's first attempted play is invalid for a stated reason. If the intended rule is not standard ordering, state that rule in the Gate 6 prompt and make Gate 5/Gate 6 consistent.

## Non-Gaps

- All four manifests use segment allowed paths (`src`), protected paths, verifier command, attempts, cleanup, and stop-on-failure as required.
- All four incomplete seeds are syntactically loadable and fail deterministically.
- The locked verifiers are local Node scripts with no network or external npm dependency.
- No old generated implementation files from `/home/agjrom/websites/cards` were imported.
- No API routes, DB persistence, runner adapters, Angular UI, report export, or Cloudflare behavior were added.
- No TODO/FIXME/follow-up/@deprecated deferral markers were added in the changed batch surface.
