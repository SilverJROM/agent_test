# Batch 4a Changes

## Branch: `main`

## User Report

"Batch-4a: add Kloo and generic CLI runner adapters in packages/runner"

## Root Cause

`packages/runner` only exposed a placeholder, so run execution had no runner-owned adapter boundary for generic CLI process execution, Kloo command construction, tmux-capable launch metadata, templated arguments, bounded logs, or timeout reporting.

## Code Changes

- `packages/runner/src/index.ts` - Replaced the placeholder with runner profile/request/result contracts, `RunnerAdapter`, `createRunnerAdapter`, command templating, display command formatting, bounded log excerpts, and runner/request env merging.
- `packages/runner/src/index.ts` - Added the generic CLI adapter with structured executable plus argv execution through `child_process.spawn` and `shell: false`.
- `packages/runner/src/index.ts` - Added the Kloo adapter with headless Kloo flag construction for model alias, workspace, prompt/prompt file, ctx/context window, temperature, effort, max steps, env, and extra args.
- `packages/runner/src/index.ts` - Added Kloo tmux mode that returns tmux launch command metadata and inner Kloo command metadata without starting tmux from tests.
- `packages/runner/src/index.test.ts` - Added focused Node tests for generic CLI execution, literal injection handling, timeout reporting, Kloo headless command construction, Kloo tmux metadata, and unsupported/manual failures.
- `packages/runner/package.json` - Updated the package test script to run `node --test dist/index.test.js` after build.

## Verification

- PASS: `corepack pnpm --filter @agent-test/runner run build`
- PASS: `corepack pnpm --filter @agent-test/runner run test`
- PASS: `corepack pnpm run build`
- PASS: `corepack pnpm run test`
- PASS: `bash scripts/doctor.sh`

## Autonomous Decisions

Autonomous decisions: none.
