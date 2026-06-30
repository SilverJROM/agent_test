# Batch 4b Independent Validation

Validator: Opus (2-agent topology, validator=opus). Effort tier accepted as PROJCORE-PROPOSED **high** (multi-module API/runner/gate persistence boundary). No counter-proposal.

## Verdict: PASS — REPRO-CLEARED-ON-LOCAL

Requirements R2, R7, R8, R12 satisfied for the persisted-run-lifecycle scope of B4b.

## Independent Command Evidence (re-run by validator)

- PASS: `corepack pnpm --filter @agent-test/api run test` — 5/5 API tests pass (419ms), incl. the two new execution tests.
- PASS: `corepack pnpm run build` — all 6 workspace packages build clean.
- PASS: `corepack pnpm run test` — runner 6/6, gates 15/15, db 2/2, api 5/5.
- PASS: `bash scripts/doctor.sh` — environment ready.

## Acceptance Criteria — Evidence

- **Auth on execute route (R12/security):** `app.use("/api", requireAuth(auth))` (main.ts:91) is registered before `POST /api/runs/execute` (main.ts:126). Unauthenticated execute returns 401 (main.test.ts:57, re-run PASS).
- **No direct shell/process in route/API code (R12):** `grep -E 'child_process|spawn|exec|shell'` over `main.ts` and `run-execution.ts` → NONE. Process execution is delegated to `createRunnerAdapter` from `@agent-test/runner` (run-execution.ts:216-229). Service uses repositories + `@agent-test/gates` (`loadGateManifests`, `createGateWorkspace`, `finalizeGateWorkspaceAttempt`, cleanup) + `@agent-test/runner`. Deps wired in `apps/api/package.json` (+`@agent-test/gates`, +`@agent-test/runner`).
- **Lifecycle + attempt history persistence (R7/R8):** independent probe driving `executeRun` directly and reading back from the SQLite repositories confirmed each persisted attempt carries status, command, exitCode, durationMs, verifierResult summary, changedFiles, protectedEdits, outsideAllowedEdits, bounded logExcerpt, artifactPath, timestamps, and error. Run carries status/startedAt/completedAt/durationMs/artifactPath.
- **maxAttempts cap (R7):** `Math.min(settings.maxAttempts ?? manifest.maxAttempts, manifest.maxAttempts)` (run-execution.ts:113). Manifest `gate-1-structured-fix` has `maxAttempts: 2`. Independent probe requested `maxAttempts: 9` → exactly **2** attempts persisted, run status `failed`, exit codes `[3, 3]`. Shipped test requests 5 → 2 attempts (PASS).
- **Prompt persists / successful workspace cleans up:** probe confirmed `prompt.md` persisted under each attempt artifact dir for both pass and fail runs; workspace dir absent after both passed and failed runs (keepWorkspace=false default). Shipped test asserts workspace removal + prompt.md presence on the passing path (PASS).
- **No real Kloo / local model / OpenRouter / LM Studio / llama.cpp / network (north-star):** `grep -niE 'openrouter|lm.?studio|llama|http(s)?://|fetch\(|node:net|axios|kloo'` over `apps/api/src/*.ts` → NONE. Tests drive a deterministic `process.execPath -e <script>` generic-CLI runner only.

## Independent Runtime Probe (beyond shipped tests)

Drove `executeRun` directly and asserted OUTCOMES from the persisted repositories (not the in-memory response):
- maxAttempts requested 9 → persisted attempts = 2 (capped); run `failed`; exit codes `[3,3]`.
- failure-path workspace cleaned; attempt-1 `prompt.md` persisted; lifecycle fields (command/duration/verifier/log/changedFiles/error=`runner-exit-3`) all present.
- passing run → status `passed`, workspace cleaned, `prompt.md` persisted.

## Scope & Policy

- Diff scope: `apps/api/{src/run-execution.ts (new), src/main.ts, src/main.test.ts, package.json}` + `pnpm-lock.yaml` + B4b projcore artifacts (incl. decisions log). No DB schema / UI / gate-fixture behavior changes.
- Deferral policy (OFF): PASS. No prohibited deferral or placeholder markers in B4b sources.

## Autonomous Decisions

Autonomous decisions: none (validator). Implementer's logged decision (prompt artifacts under artifact root, disposable workspaces under workspace root) is consistent with R8 persistence + R7 workspace cleanup and is accepted.
