# agent_test North Star

Build a reusable local-first agent benchmark app that another user can clone, install, configure, run, and use to compare coding agents without reading raw benchmark scripts.

## Scope

- Local-first Linux/macOS app.
- Angular web UI.
- Node API and local runner.
- SQLite persistence.
- Kloo and generic CLI runner adapters.
- Plug-and-play deterministic gate packs.
- Cards Gate 5/6 for Lucky9 and Pusoy Dos only.
- Persistent roster/history/reports.

## Out Of Scope

- Cloudflare deployment in v1.
- Remote runner daemon.
- Poker/Blackjack gate packs.
- Multi-user RBAC.

## Effort Policy

- Expected mix: routine 20% / medium 55% / high 25% / xhigh 0%.
- Cost-quality posture: A for runner/DB/gate isolation; B for UI/scaffold slices.
- High floors: runner adapters, workspace isolation, DB schema, auth.
- Medium cap: static docs, README, simple UI screens.
- 3-agent triggers: protected path enforcement, command execution safety, auth boundaries.
- Planner invocation: Opus for runner/workspace/auth architecture if needed; Grok Build for light/medium plan handshakes.

