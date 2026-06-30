---
source: grok/composer
date: 2026-06-30
batch: batch-3c
requirements: [R4, R5]
---

# Batch 3c Cards Cleanroom Fixtures

## Decision

Define explicit seed export APIs in manifest prompts and locked verifiers rather than copying any prior generated Lucky 9/Pusoy Dos implementations.

## Counterfactual

The alternative was importing solved modules from `/home/agjrom/websites/cards`. That would violate the cleanroom requirement and couple fixtures to stale generated outputs.

## Reasoning

B3c is fixture-only content on top of the proven B3a/B3b loader and verifier execution path. Locked verifiers must be the behavioral contract. Incomplete ESM seed stubs (`throw new Error("not implemented")`) keep challenges syntactically loadable while guaranteeing deterministic verifier failure until an agent solves them.

## Seed API contracts chosen

- Lucky 9 Gate 5: `cardValue`, `handValue`, `compareHands` returning `'first' | 'second' | 'draw'`.
- Pusoy Dos Gate 5: `compareSingle`, `comparePair`, `validateHand` with rank order `3..2` and suit order `clubs < diamonds < hearts < spades`.
- Lucky 9 Gate 6: `createLucky9Table()` with `addPlayer`, `deal(deckOrder)`, `evaluate`, `isFinished`, `getRoundSummary`; player receives first two deck cards, banker receives next two.
- Pusoy Dos Gate 6: `createPusoyDosTable({ players, hands })` with `play`, `pass`, `getCurrentPlayer`, `getFinishOrder`, `isFinished`; first lead must include 3♣; pass-reset returns control to last player who played.

## Scope Guard

No engine, API, DB, runner, UI, report, or Cloudflare changes were made.

## Autonomous decisions

- Used `'first'/'second'/'draw'` comparison tokens for symmetry across Gate 5 modules.
- Stored verifier-only deterministic inputs in per-fixture `fixtures/*.json` files protected from agent edits.
- Used `Object.isFrozen` OR stable JSON snapshot check for Lucky 9 immutable-ish round summary assertion to avoid over-constraining implementation style.