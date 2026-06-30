# Batch-2 Changes

## User report verbatim
Batch-2: Backend API, auth, SQLite schema, and repository layer. Requirements assigned: R3, R8, R11, R12. Scope guard: metadata persistence/auth/API only; no runner process execution, no gate workspace/verifier execution, no Angular UI screens, no CF deployment.

## Root cause mechanism
B1 left `apps/api`, `packages/core`, and `packages/db` as placeholders. There was no domain contract, schema migration path, repository boundary, SQLite persistence, local auth, or metadata API for roster/history state.

## Code changes by file
- `packages/core/src/index.ts`: Added domain types, zod payload/env schemas, list filters, async repository interfaces, and config import service contracts.
- `packages/db/migrations/001_init.sql`: Added numbered migration for `schema_migrations`, `runners`, `models`, `gates`, `runs`, and `run_attempts`.
- `packages/db/src/index.ts`: Added SQLite connection factory, migration runner, repository implementations, JSON mapping, filtering, and idempotent roster import from object or file.
- `apps/api/src/main.ts`: Added Express app factory, startup bootstrap, HMAC cookie auth, public health/auth routes, protected metadata CRUD routes, query filter normalization, and error handling.
- `packages/db/src/index.test.ts`: Added temp-file SQLite migration/import/repository tests.
- `apps/api/src/main.test.ts`: Added API auth/status and metadata route tests using Supertest and temp SQLite repositories.
- `configs/roster.example.json`: Added example seed metadata for runners, one model, and one gate.
- `.env.example`: Added auth secret, DB path, and seed config variables.
- `apps/api/package.json`, `packages/core/package.json`, `packages/db/package.json`, `pnpm-lock.yaml`: Added approved dependencies and package test/start scripts.
- `tsconfig.base.json`: Enabled declaration output so workspace package `types` entries resolve for dependent packages.

## Scope guard result
The implementation stores metadata only. It does not shell out, launch runners, execute verifier commands, create workspaces, render Angular screens, export reports, or deploy Cloudflare resources.

## Autonomous decisions
- `decisions/2026-06-30-batch-2-backend-contracts.md`
