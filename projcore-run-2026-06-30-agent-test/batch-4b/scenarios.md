# Batch 4b Scenarios

## Scope

Requirements: R2, R7, R8, R12.

This batch covers API-triggered local run execution using configured metadata, the generic CLI runner adapter, gate workspace/verifier primitives, and persisted run/attempt history.

## Scenarios

- TS-4B-001: `POST /api/runs/execute` is protected by the existing local auth middleware.
- TS-4B-002: An authenticated launch resolves model, runner, and gate metadata, creates a run, marks it running, executes a deterministic generic CLI against an isolated gate workspace, and completes the run as passed.
- TS-4B-003: The selected gate task prompt is written to a persistent attempt artifact file and passed to the runner as `{{promptFile}}`.
- TS-4B-004: A passed attempt persists attempt number, status, command, exit code, duration, verifier summary, changed files, protected edits, outside-allowed edits, bounded log excerpt, artifact path, and timestamps.
- TS-4B-005: Runner failures persist failed attempts and stop at the gate manifest `maxAttempts`, even when request settings ask for more attempts.
- TS-4B-006: The API composes repository, gate, and runner packages without frontend shell access or direct process logic in the route handler.

## Boundary

This slice adds deterministic generic CLI execution only. It does not add Angular UI, report export UI, roster redesign, Kloo execution tests, or paid/local model invocation.
