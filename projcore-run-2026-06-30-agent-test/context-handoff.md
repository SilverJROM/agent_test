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
- B4a: runner adapter package verified. Generic CLI executes structured argv in workspace; Kloo adapter builds headless commands and tmux launch metadata; process mode uses no-shell spawn; result shape is ready for B4b persistence.
- B4b: persisted run execution lifecycle verified. Authenticated `POST /api/runs/execute` resolves model/runner/gate metadata, executes deterministic generic CLI attempts in isolated gate workspaces, persists run/attempt history, writes prompt artifacts, enforces manifest `maxAttempts`, cleans workspaces, and never calls real Kloo/model/network in tests.
- B5a: Angular authenticated dashboard shell verified. `apps/web` is now a standalone Angular 19 app with same-origin `/api` dev proxy, login/logout/status, persisted API base, summary counts, read-only models/runners/gates/recent runs lists, desktop/mobile screenshots, and live web-origin auth smoke.
- B5b: run launcher and result detail views verified. Authenticated users can choose active model/gate, set optional max attempts/timeout/keep-workspace settings, execute through `POST /api/runs/execute`, select returned or persisted runs, and view run detail plus attempt rows loaded from `/api/runs/:runId/attempts`. Opus validation confirmed web 9/9, full build/test/doctor green, no frontend shell/runtime coupling, and corrected mobile run id rendering.
- B5c: roster/history filters and latest summaries verified. UI now supports model filters for provider, runner, cost tier, RAM bucket, capability, and latest status; run filters for model/gate/status; clear filters; data-derived filter options; latest result columns; filtered empty states; and responsive desktop/mobile screenshot proof. Opus validation confirmed web 13/13, full build/test/doctor green, and scope clean.
- B6: reports, doctor, docs, and local smoke verified. `packages/report` exports deterministic markdown/CSV/JSON helpers; `scripts/doctor.sh` validates local config and runtime paths; `scripts/smoke-local.mjs` builds and runs an in-process authenticated generic CLI smoke; README/docs cover quickstart, LAN binding, config, validation, reports, local auth, and local-v1 boundaries. Opus validation confirmed report 4/4, full build/test/doctor/smoke green.
- B6-c1: coordinator Q0 reopened B6 because R9 required a reports UI. Correction added authenticated `/api/reports?format=markdown|csv|json`, an Angular Reports panel with format dropdown/Generate/metadata/preview states, focused API/web tests, README mention, and desktop/mobile screenshots. Opus validation confirmed API 6/6, web 14/14, full build/test/doctor/smoke green, screenshots clean, and scope clean.

Final state:

- Queue complete. All R1-R12 requirements verified.
