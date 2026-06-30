# agent_test

Local-first v1 app scaffold for testing coding agents on your own machine.

## What this is

`agent_test` is a lightweight monorepo foundation for running local agent experiments.
It runs web and API surfaces from your local host or LAN without requiring any remote service to start.

## Structure

- `apps/web` — web app package (placeholder entry points)
- `apps/api` — api app package (placeholder entry points)
- `packages/core` — shared domain/library code
- `packages/db` — database abstraction placeholder
- `packages/gates` — gate orchestration placeholder
- `packages/runner` — runner abstraction placeholder
- `packages/report` — reporting abstraction placeholder
- `gates` — future gate configuration workspace
- `data` — runtime data cache/workspace support
- `results` — run results and artifacts (runtime generated)
- `workspaces` — local workspace storage

## Requirements coverage (R1, R10, R12)

- R1: local-first install and start flow that runs on the developer machine and can bind to LAN.
- R10: friend-friendly install, diagnostics, and start scripts for cloning and running.
- R12: package boundaries that keep API, runner, and reports separable for a future Cloudflare control-plane split.

## Quickstart

1. Clone repository
2. Copy environment defaults:

```bash
cp .env.example .env
```

3. Run install helper:

```bash
bash ./scripts/install.sh
```

4. Run diagnostics if needed:

```bash
pnpm run doctor
```

5. Start both local surfaces:

```bash
pnpm start
```

`pnpm start` runs through `scripts/start.sh` and binds to the host in `.env`.
To enable LAN access, set `AGENT_TEST_BIND_HOST=0.0.0.0` in `.env` (default).

If `pnpm` is not installed globally, `scripts/install.sh` will activate it using `corepack`.

## Local-first run strategy

The foundation is intentionally small in B1. The first milestone keeps startup and install paths deterministic:
- one workspace install path (`pnpm install`)
- one command to boot web+api in local mode
- explicit local ports and host binding via `.env`
- explicit docs for next-step execution paths

## Cloudflare portability note

Boundary separation is explicitly enforced:
- API, runner, gate, and reporting live in dedicated packages
- web is isolated to its own workspace package
- runner and gate packages do not depend on Cloudflare runtime primitives

This keeps future extraction to edge workers or Cloudflare services straightforward without changing the monorepo contract.
