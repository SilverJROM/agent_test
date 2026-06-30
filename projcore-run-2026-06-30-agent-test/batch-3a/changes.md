# Batch-3a Changes

## User report verbatim
Batch-3a: add gate manifest loader and cheap Gate 0/1 fixture packs. Requirements assigned: R4, R6.

## Root cause mechanism
The gates package shipped with placeholder exports and lacked filesystem-backed gate manifests. There was no way to add gates through source-controlled packs without code changes or to provide cheap deterministic Gate 0/1 smoke fixtures required for initial screening.

## Code changes by file
- `packages/gates/src/index.ts`: Replaced placeholders with a typed gate manifest model, runtime manifest parser/validator, duplicate-id guard, and discovery loader that scans directories for `manifest.json`.
- `packages/gates/src/index.test.ts`: Added focused package tests for fixture discovery, malformed validation, missing manifest errors, and duplicate id detection.
- `packages/gates/fixtures/gate-0-smoke/manifest.json`: Added deterministic smoke fixture with one small task, low attempt cap, and stop-on-failure default policy.
- `packages/gates/fixtures/gate-1-structured-fix/manifest.json`: Added deterministic structured fixture with strict prompt output contract, low attempt cap, and stop-on-failure default policy.
- `packages/gates/package.json`: Added manifest fixture copy step and test script to run package-local node test after build.

## Scope guard result
Loader/fixtures scope only: no workspace creation, verifier process execution, protected path diff enforcement, runner adapters, API integration, UI, Cards Gate 5/6, report export, or Cloudflare behavior.

## Autonomous decisions
- `decisions/2026-06-30-batch-3a-manifest-loader.md`
