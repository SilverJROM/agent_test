# Batch 4a Scenarios

## Scope

Requirements: R2, R7, R12.

This batch covers the runner adapter package only: adapter contracts, generic CLI execution, Kloo command construction, tmux launch metadata, no-shell process safety, and deterministic runner result capture.

## Scenarios

- TS-4A-001: Generic CLI adapter executes a Node fixture in an isolated workspace and receives templated workspace, prompt, model alias, gate id, and attempt number arguments.
- TS-4A-002: Generic CLI adapter passes injected prompt characters as literal argv data and does not shell-expand them.
- TS-4A-003: Generic CLI adapter reports timeout, duration, command, argv, exit status, signal, stdout excerpt, stderr excerpt, and log excerpt deterministically.
- TS-4A-004: Kloo headless adapter builds a Kloo-owned command containing model alias, workspace, prompt file, context, temperature, effort, max steps, runner env, and extra settings without caller-side Kloo flags.
- TS-4A-005: Kloo tmux mode returns tmux-capable launch metadata and an inner Kloo command without executing real tmux.
- TS-4A-006: Manual and unsupported runner kinds fail with clear adapter errors.

## Scope Guard

No API routes, DB persistence, Angular UI, gate fixtures, model roster changes, report exports, or external Kloo/tmux integration tests were added.
