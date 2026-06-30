# agent_test Original Requirements

## R1. Local-First Agent Test App

Build `agent_test` as a local-first Linux/macOS web application that runs on the user's machine, can bind to the LAN, and focuses on testing coding agents and logging results.

Acceptance:

- App starts locally from documented scripts.
- Web UI is reachable from localhost and can be configured to bind to `0.0.0.0`.
- No Cloudflare runtime is required for v1.

## R2. Configurable Runner System

Support pluggable runners with built-in support for `kloo` and a generic CLI runner.

Acceptance:

- Runner profiles can be configured and listed.
- Kloo runner settings include command, mode/headless or tmux-capable metadata, model/alias args, and environment variables.
- Generic CLI runner can execute a templated command against an isolated workspace.
- Runner abstraction does not hard-code Kloo-only assumptions.

## R3. Configurable Model/Agent Roster

Allow users to define, view, tag, and filter agents/models.

Acceptance:

- Model profiles include id, display name, provider, model id/alias, runner id, context, cost metadata, RAM/self-host notes, capability tags, and active status.
- UI can filter by provider, runner, cost tier, RAM bucket, capability, and pass/fail history.
- Roster persists across restarts.

## R4. Plug-And-Play Gates

Support expandable gate/test packs from filesystem manifests so new tests can be added later.

Acceptance:

- Gate loader discovers manifest-backed test packs.
- Gate manifests define tasks, allowed paths, protected paths, verifier commands, max attempts, cleanup behavior, difficulty, and tags.
- Adding a new gate folder does not require backend code changes for basic listing/execution.

## R5. Cards Gate 5/6 Cleanroom Test Pack

Include Cards Gate 5/6 cleanroom tests for Lucky 9 and Pusoy Dos only.

Acceptance:

- Gate 5 includes medium rule-module tests for Lucky 9 core and Pusoy Dos rules.
- Gate 6 includes complex table/workflow tests for Lucky 9 table and Pusoy Dos table.
- Fixtures include prompts, seed target files, and locked verifiers.
- No old generated implementation files are imported.

## R6. Deterministic, Low-Token Initial Gates

Provide cheaper deterministic early gates to screen weak models before large tests.

Acceptance:

- Gate 0/1 style smoke tests exist with small prompts and deterministic verifiers.
- Defaults limit cheap gates to low attempts.
- Users can choose which gates to run and can stop on failure or continue.

## R7. Run Execution And Verification

Execute selected model/runner/gate combinations through isolated workspaces and deterministic verifier commands.

Acceptance:

- Run creation stores model, runner, gate, tasks, settings, and status.
- Each attempt captures duration, command, exit status, verifier result, changed files, protected/outside edits, and concise logs.
- Protected path edits or outside-allowed edits fail the attempt.
- Workspaces are deleted after metadata capture unless explicitly kept.

## R8. Persistent Results Memory

Persist all previous tests so users can tell what was tested and who passed/failed.

Acceptance:

- Run history persists in SQLite.
- Roster displays latest result and pass/fail by gate.
- Results include attempts, tokens when available, cost when available, duration, errors, and artifact paths.
- Reports can be exported as markdown, CSV, and JSON.

## R9. Web UI

Provide a usable web UI for configuration, running tests, viewing history, filtering models, and reading results.

Acceptance:

- UI screens exist for dashboard, models, runners, gates, run launcher, results, and reports.
- UI uses practical controls: dropdowns for model/gate, filters, status chips, detail panels, and run actions.
- UI does not require manual file editing for normal use.

## R10. Installability And Friend-Friendly Use

Make the project easy for another user to clone, install, diagnose, and run.

Acceptance:

- README includes quickstart.
- `.env.example` exists.
- Install/start/doctor scripts exist.
- Doctor script checks Node/package manager, SQLite availability, Kloo availability, writable paths, and configured secrets.

## R11. Simple Local Auth

Protect the local UI/API with a simple password/session gate.

Acceptance:

- Local password configured through `.env`.
- Unauthenticated users cannot access API data or run tests.
- Auth is intentionally simple and documented as local-only.

## R12. Future Cloudflare Portability

Keep boundaries compatible with a future Cloudflare control-plane split without implementing Cloudflare deployment now.

Acceptance:

- DB access goes through a repository boundary.
- Runner execution is isolated behind adapters.
- No frontend code directly shells out.
- Cloudflare deployment is documented as future work, not required for v1.

