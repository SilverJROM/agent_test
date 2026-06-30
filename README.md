# agent_test

Local-first web app for benchmarking coding agents against deterministic gates.

`agent_test` runs on your machine or LAN. It provides an Angular dashboard, authenticated Express API, SQLite persistence, runner adapters, reusable gate fixtures, local smoke validation, diagnostics, and deterministic report exports.

## Requirements

- Node.js 18.18 or newer
- Corepack
- pnpm 9.x through Corepack or a global pnpm install
- Linux or macOS shell environment

No cloud service is required for local startup or smoke validation.

## Quickstart

```bash
cp .env.example .env
bash ./scripts/install.sh
corepack pnpm run doctor
corepack pnpm start
```

Open the web dashboard at `http://127.0.0.1:4200` when binding locally. If `.env` uses `AGENT_TEST_BIND_HOST=0.0.0.0`, open the machine's LAN address on the configured web port.

The default local password in `.env.example` is:

```text
change-me-local-password
```

Change `AGENT_TEST_LOCAL_PASSWORD` and `AGENT_TEST_AUTH_SECRET` before sharing the app on a LAN.

## App Structure

- `apps/web` — Angular dashboard for auth, roster, launch, filters, run history, reports, and run details.
- `apps/api` — Express API with cookie auth, metadata CRUD, run execution, attempt history, and report exports.
- `packages/core` — shared TypeScript schemas and domain types.
- `packages/db` — SQLite migrations, repositories, and roster import.
- `packages/gates` — gate manifests, workspace copy/classification, verifier execution, cleanup.
- `packages/runner` — `generic-cli` and `kloo` runner adapter contracts.
- `packages/report` — markdown, CSV, and JSON exports for persisted result history.
- `scripts` — install, start, doctor, and local smoke validation.
- `configs/roster.example.json` — sample runner/model/gate roster import.
- `data`, `results`, `workspaces` — local runtime directories.

## Environment

Copy `.env.example` to `.env`.

Important variables:

- `AGENT_TEST_BIND_HOST` — `127.0.0.1` for local-only, `0.0.0.0` for LAN.
- `AGENT_TEST_WEB_PORT` — Angular dev server port.
- `AGENT_TEST_API_PORT` — API port.
- `AGENT_TEST_LOCAL_PASSWORD` — local dashboard/API login password.
- `AGENT_TEST_AUTH_SECRET` — HMAC cookie secret; must be at least 32 characters.
- `AGENT_TEST_DATA_DIR` — SQLite and runtime data root.
- `AGENT_TEST_DB_PATH` — optional explicit SQLite DB path.
- `AGENT_TEST_SEED_CONFIG` — optional roster JSON loaded on API startup.
- `KLOO_COMMAND` — optional Kloo executable name/path.
- `AGENT_TEST_REQUIRE_KLOO=true` — makes doctor fail if Kloo is missing.

Doctor never prints secret values.

## Running

Start web and API together:

```bash
corepack pnpm start
```

Start package dev commands directly:

```bash
corepack pnpm --parallel --filter @agent-test/web --filter @agent-test/api run dev
```

The web app uses same-origin `/api` calls through the Angular proxy in development.

## Configuration Flow

Use `configs/roster.example.json` as the shape for local runners, models, and gates:

- runners describe the executable adapter (`generic-cli`, `kloo`, or manual metadata);
- models point at a runner and carry provider/cost/capability metadata;
- gates describe available benchmark entries in the dashboard.

The API imports `AGENT_TEST_SEED_CONFIG` on startup when configured.

## Validation Commands

```bash
corepack pnpm run doctor
corepack pnpm --filter @agent-test/report run test
corepack pnpm run build
corepack pnpm run test
corepack pnpm run smoke:local
```

`smoke:local` builds the repo, creates a temp SQLite DB, starts the API app in-process, authenticates over HTTP, executes a deterministic `generic-cli` run with Node, verifies persisted run/attempt history, exports markdown/CSV/JSON reports, checks artifact presence and workspace cleanup, then removes temp files.

The smoke command does not call Kloo, OpenRouter, llama.cpp, remote models, or network providers.

## Report Exports

`packages/report` exports:

- `exportReportMarkdown(input)`
- `exportReportCsv(input)`
- `exportReportJson(input)`
- `createReportJson(input)`

Inputs are existing core types: runs, attempts, models, gates, and runners. Exports use stable run ordering, grouped attempts, CSV escaping, status/model/runner/gate summaries, durations, token/cost fields, errors, and artifact paths.

Authenticated users can generate markdown, CSV, or JSON reports from the dashboard Reports panel. The API also exposes the same package-backed export content at `/api/reports?format=markdown`, `/api/reports?format=csv`, and `/api/reports?format=json`.

See `docs/reporting.md` for a small usage example.

## Local-Only V1 Boundary

V1 is local-first:

- SQLite is the persistence layer.
- Runner execution happens on the local machine in isolated workspaces.
- Result artifacts are stored on the filesystem.
- The dashboard and API are single-user local tools protected by local password auth.

Cloudflare remains a future portability target only. The repo keeps UI, API/control plane, DB repositories, runner adapters, gate/verifier logic, artifact storage, and report exports separated so a future edge/control-plane split does not require changing the v1 local contract.
