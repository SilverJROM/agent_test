# agent_test Project Specs

**Type:** Local-first web application
**projcore_session:** agent_test
**Lifecycle:** pre-live

## 1. Purpose

`agent_test` is a reusable local benchmark app for testing coding agents against deterministic gates. It must be easy to install on Linux/macOS, run on a local network, configure agent runners, launch tests, and retain pass/fail history.

## 2. Architecture

Local-first monorepo:

- Angular frontend for dashboard/configuration/results.
- Node backend for API, SQLite persistence, local job orchestration, runner execution, workspace management, and report export.
- SQLite database for local persistence.
- Filesystem artifacts for logs, summaries, result JSON, temporary workspaces, and exported reports.
- Runner adapters for `kloo` and generic CLI in v1.

Cloudflare is a future option, not a v1 deployment target. Keep these boundaries clean:

- UI
- API/control plane
- DB repository layer
- runner adapter layer
- gate/verifier layer
- artifact storage layer

## 3. Runtime And Deployment

Local runtime is authoritative for v1. The app must be able to bind to `0.0.0.0` for LAN testing.

Cloudflare migration is deferred. Do not add Workers/D1 deployment in v1 unless explicitly queued later.

## 4. Data Conventions

Use SQLite migrations. Store model/runner/gate/run history in normalized tables. Do not store raw generated implementation workspaces as durable history unless a run explicitly enables forensic retention.

## 5. Secrets

Local secrets live in `.env`. OpenRouter/API keys must not be committed. UI may display configured/missing status but must not expose raw secrets after save/load.

## 6. Runner Conventions

Runner adapters must be pluggable. Built-in v1 adapters:

- `kloo`
- `generic-cli`

Runner execution must use isolated workspaces, locked verifier commands, configurable allowed/protected paths, attempt limits, and cleanup policy.

## 7. Gates

Gate packs are filesystem fixtures with manifests, prompts, seeds, and verifiers. v1 must include Cards Gate 5/6 for Lucky 9 and Pusoy Dos only. Poker/Blackjack are out of scope.

## 8. Testing Expectations

Minimum acceptance:

- Backend unit/API tests for core repository and runner/gate logic.
- Frontend build and representative UI tests or smoke checks.
- End-to-end local smoke proving the UI can list gates/models, create a run record, and execute at least a deterministic/generic test path.

## 9. Out Of Scope For V1

- Full Cloudflare deployment.
- Remote runner daemon.
- Docker-first packaging.
- Poker/Blackjack gates.
- Multi-user RBAC.
- Paid OpenRouter execution beyond configuration scaffolding unless explicitly approved.

