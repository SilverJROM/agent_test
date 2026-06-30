# Batch-3a Scenarios

## Proof obligations
- [x] R4: gate manifests can be discovered from filesystem folders and parsed into typed `GateManifest` objects.
- [x] R4: missing manifests, malformed manifests, and missing task/verifier fields fail with clear, deterministic validation errors.
- [x] R4: duplicate gate ids across folders are rejected.
- [x] R4: manifest schema includes manifest fields: id/name/description/difficulty/tags/tasks/allowed paths/protected paths/verifier commands/max attempts/cleanup/default run policy.
- [x] R6: Gate 0 and Gate 1 manifests exist in source-controlled fixtures and use small deterministic prompts.
- [x] R6: early-gate run defaults cap attempts and stop on failure.
- [x] Scope guard: no workspace/verifier execution logic, no API/model runner integration, no UI/report/export changes.

## Executed scenarios
- `packages/gates/src/index.test.ts` verifies discovery, malformed validation, missing manifest detection, and duplicate id rejection.
- `packages/gates/src/index.ts` exports loader behavior with explicit schema/validation and discovery for folder-based manifests.
- `packages/gates/fixtures/gate-0-smoke/manifest.json` and `packages/gates/fixtures/gate-1-structured-fix/manifest.json` provide deterministic low-attempt defaults.
