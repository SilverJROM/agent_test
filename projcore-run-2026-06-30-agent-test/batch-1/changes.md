# Batch-1 Changes

## Files added
- Root scaffold: `package.json`, `pnpm-workspace.yaml`, `tsconfig.base.json`, `.gitignore`, `.env.example`, `README.md`.
- Monorepo packages: `apps/web`, `apps/api`, `packages/core`, `packages/db`, `packages/gates`, `packages/runner`, `packages/report` package.json/tsconfig/src placeholders.
- Automation scripts: `scripts/install.sh`, `scripts/start.sh`, `scripts/doctor.sh`.
- Required directories: `gates`, `data`, `results`, `workspaces`.
- Batch artifacts: `scenarios.md`, `changes.md`, `review.md`, `test-report.md`, `independent-validation.md`.
- Required decision record: `decisions/2026-06-30-batch-1-foundation-mvp.md`.

## Scope guard
No database schema, gate execution engine, runner implementation, or Angular screen implementation was added in this batch.

## Batch-1 correction iteration 1
- Added `@types/node` to root `package.json` `devDependencies` to satisfy `"types": ["node"]` in `tsconfig.base.json` and avoid TS2688.

## Batch-1 correction iteration 2
- Added `packageManager: "pnpm@9.15.4"` to root `package.json`.
- Updated `scripts/install.sh` to:
  - bootstrap pnpm via `corepack prepare pnpm@9.15.4 --activate` when `pnpm` is missing,
  - fall back to `corepack pnpm` command path,
  - run install as `pnpm install --ignore-scripts` equivalent via selected command.
- Updated `scripts/doctor.sh` to report corepack availability and pnpm bootstrap guidance, including `corepack pnpm` fallback messaging.
- Updated root workspace scripts to use `corepack pnpm` for `dev/build/test` and adjusted `scripts/start.sh` to use corepack fallback when `pnpm` is not on PATH.

## Batch-1 correction iteration 3
- Updated package-level `test` scripts in:
  - `apps/web/package.json`
  - `apps/api/package.json`
  - `packages/core/package.json`
  - `packages/db/package.json`
  - `packages/gates/package.json`
  - `packages/runner/package.json`
  - `packages/report/package.json`
  from `pnpm run build` to `corepack pnpm run build` so tests run when pnpm is available only via corepack.
