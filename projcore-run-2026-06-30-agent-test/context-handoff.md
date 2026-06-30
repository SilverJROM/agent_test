# Context Handoff

Repo: `/home/agjrom/websites/agent_test`

User wants `agent_test`: a reusable local-first web app for testing coding agents, logging persistent results, filtering model roster, and running plug-and-play deterministic gates.

Key decisions:

- Local-first now. Cloudflare-ready boundaries only; no CF deploy in v1.
- Angular frontend, Node API, SQLite, pnpm monorepo.
- Built-in v1 runners: Kloo and generic CLI.
- Gates are filesystem packs. Include cheap Gate 0/1 and Cards Gate 5/6 Lucky9/Pusoy Dos.
- Secrets in `.env`; simple local password gate.
- Team: Codex coordinator; Grok Build co-planner; Opus for complex planning/validating Codex55; implementers Spark, Codex55, Grok Composer; Codex55 validates light implementers.

Accepted batches:

- B1: monorepo foundation, env docs, install/start/doctor scripts verified.
- B2: Express metadata API, auth, SQLite schema/repositories verified.
- B3a: gate manifest loader and cheap Gate 0/1 fixtures verified.
- B3b: isolated workspace/verifier execution, path safety, snapshots, cleanup, and no-shell command execution verified.
- B3c: Cards Gate 5/6 cleanroom fixtures verified after one correction loop. Final validation proves incomplete seeds fail deterministically and known-good temp-copy solutions pass 4/4 for Lucky9 core, Pusoy Dos rules, Lucky9 table, and Pusoy Dos table.

Next batch:

- B4: add Kloo and generic CLI runner adapters with attempt tracking. Build on `packages/gates` primitives from B3b/B3c and keep adapters isolated from API/UI.
