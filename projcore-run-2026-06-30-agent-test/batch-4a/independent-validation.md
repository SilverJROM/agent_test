# Batch 4a Independent Validation

Validator: Opus (2-agent topology, implementer=Codex55). Effort tier confirmed: **high** (process execution + command templating are safety-critical boundaries).

## Verdict: PASS — REPRO-CLEARED-ON-LOCAL

Requirements R2, R7 (adapter-level), R12 (runner boundary) satisfied for the package-only scope of B4a.

## Independent Command Evidence (re-run by validator, not copied)

- PASS: `corepack pnpm --filter @agent-test/runner run build` — tsc clean under strict project settings.
- PASS: `corepack pnpm --filter @agent-test/runner run test` — 6/6 runner tests pass (122ms).
- PASS: `corepack pnpm run build` — all workspace packages build (core, runner, gates, db, report, api).
- PASS: `corepack pnpm run test` — runner 6/6, gates 15/15, db 2/2, api 3/3.
- PASS: `bash scripts/doctor.sh` — Node v20.20.1, corepack 0.34.6, `.env` found, environment ready.

## Code Inspection Evidence

- **No-shell process execution:** `executeBuiltCommand` uses `spawn(executable, [...args], { shell: false })` (src/index.ts:236-241). This is the only subprocess path; tmux mode does not spawn at all (returns prepared metadata).
- **Generic CLI structured exec + argv:** `GenericCliRunnerAdapter.buildCommand` resolves the executable and renders an argv array from `args`/`commandArgs`/`argv` settings; cwd is `path.resolve(workspaceDir)` (src/index.ts:304-326).
- **Templating coverage:** `renderRunnerTemplate` regex matches all six tokens — `workspace|prompt|promptFile|modelAlias|gateId|attemptNumber` (src/index.ts:145-149); `templateValuesFor` resolves each, with workspace/promptFile absolutized (src/index.ts:134-143).
- **Kloo isolation:** Kloo-specific flag construction (`--model/--workspace/--prompt(-file)/--ctx/--temperature/--effort/--max-steps`, baseArgs/extraArgs, env) lives only in `buildKlooHeadlessArgs` + `KlooRunnerAdapter` (src/index.ts:332-435). Generic adapter hard-codes no Kloo flags. Profile contract (`RunnerProfile`) is kind-agnostic.
- **Kloo tmux:** mode `tmux` returns `executionMode: "tmux-launch"` with `metadata.tmuxCapable: true`, sessionName, and innerCommand; `execute` short-circuits without spawning (src/index.ts:215-232, 387-411).
- **Failure clarity:** `manual` and unknown kinds throw clear errors in `createRunnerAdapter` (src/index.ts:437-449); covered by TS-4A-006.
- **Result shape for B4b persistence:** `RunnerExecutionResult` exposes durationMs, command, argv, cwd, exitCode, signal, timedOut, stdout/stderr/log excerpts, and error — sufficient for B4b attempt records.

## Independent Runtime Probes (beyond shipped tests)

- **Probe 1 — command-not-found:** generic adapter with a non-existent binary returned `exitCode=-2`, `error="spawn ... ENOENT"`, `timedOut=false`, numeric `durationMs`, argv/command preserved. The failure is captured in the structured result (no throw), so B4b can mark the attempt failed.
- **Probe 2 — log truncation:** 100 KB of stdout with `maxLogBytes: 128` produced exactly 128-byte `stdoutExcerpt` and `logExcerpt`. Bounded-log guarantee holds.
- **Probe 3 — tmux session sanitization:** `gateId: "g; rm -rf /"` sanitized to `agent-test-g--rm--rf---attempt-1` — shell-meta characters stripped before reaching the tmux session name.

## Scope & Policy

- Diff scope: `packages/runner/{src/index.ts, src/index.test.ts, package.json}` plus B4a projcore artifacts only. No API/DB/UI/gate-fixture/report behavior added.
- Deferral policy (OFF): PASS. No prohibited deferral markers in runner source or tests.

## Autonomous Decisions

Autonomous decisions: none. (Effort tier accepted as PROJCORE-PROPOSED `high`; no counter-proposal needed.)
