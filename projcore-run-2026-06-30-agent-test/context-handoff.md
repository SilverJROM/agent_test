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

