# agent_test Implementation Plan

## Team

- Coordinator: Codex / projcore.
- Co-planner: Grok Build for light/medium tasks.
- Complex co-planner: Opus for hard/complex planning.
- Implementers: Spark, Codex55, Grok Composer.
- Validators: Codex55 validates Spark/Grok Composer work. Opus validates Codex55 work; fallback to Grok Build if Opus weekly budget falls below 2%.
- Red team/deliberation: Haiku, Grok Build, Opus only when needed.

## Architecture

Use a local-first TypeScript monorepo:

- `apps/web`: Angular UI.
- `apps/api`: Node API and local runner orchestration.
- `packages/core`: shared types/config.
- `packages/db`: SQLite repository and migrations.
- `packages/runner`: runner adapter contracts and built-ins.
- `packages/gates`: gate loader, workspace manager, verifier engine.
- `packages/report`: markdown/csv/json exports.
- `gates`: reusable gate packs.
- `scripts`: install/start/doctor.

Package manager: pnpm.

## Batches

### B1. Repository Foundation

Initialize monorepo, package scripts, README, env example, baseline TypeScript config, lint/build skeleton, and app directories.

Assigned requirements: R1, R10, R12.

### B2. Backend Core And SQLite

Implement API shell, SQLite migrations, repository layer, model/runner/gate/run data model, config import, and auth foundation.

Assigned requirements: R3, R8, R11, R12.

### B3. Gate Engine And Cleanroom Fixtures

Implement gate loader, workspace copy, allowed/protected path checks, verifier execution, cleanup policy, cheap Gates 0/1, and Cards Gate 5/6 Lucky9/Pusoy fixtures.

Assigned requirements: R4, R5, R6, R7.

### B4. Runner Adapters

Implement Kloo and generic CLI adapters, job execution lifecycle, attempt tracking, logs, and tmux/headless metadata.

Assigned requirements: R2, R7.

### B5. Angular UI

Implement dashboard, model roster/filtering, runner configuration, gate browser, run launcher, and result detail views.

Assigned requirements: R3, R9.

### B6. Reports, Doctor, End-To-End Validation

Implement exports, doctor checks, final docs, local LAN start instructions, and e2e smoke validation.

Assigned requirements: R8, R10, R1.

## Validation Strategy

- TypeScript build for all packages/apps.
- Unit/API tests for DB/gates/runner logic.
- Frontend build and UI smoke.
- Local deterministic run using generic CLI or test fixture.
- Cleanroom verification that generated workspaces are not retained by default.

