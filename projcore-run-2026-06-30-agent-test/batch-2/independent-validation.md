# Batch-2 Independent Validation

## Validation status
Implementation-side validation completed. Dedicated projcore validator review is pending coordinator dispatch.

## Requirement mapping
- R3: Verified by DB and API tests creating, updating, listing, tagging, and filtering runner/model metadata.
- R8: Verified by DB and API tests persisting run and attempt history metadata in SQLite.
- R11: Verified by API tests for unauthenticated rejection, login, auth status, and logout.
- R12: Verified by code boundary review and build: `packages/core` owns interfaces/schemas, `packages/db` owns SQLite, and `apps/api` consumes repositories.

## Evidence
- Full build passed.
- Full test suite passed.
- Doctor passed.
- Scope guard reviewed: no runner execution, gate execution, Angular UI, report export, or Cloudflare deployment.

---

# Independent Validator Result (Opus — validator ≠ implementer)

**Date:** 2026-06-30 · **Validator:** Claude Opus (independent of Codex55 implementer)
**Verdict:** PASS — STATUS: REPRO-CLEARED-ON-LOCAL
**Effort tier confirmed:** high (no counter-proposal; schema/auth/repository boundary are high-floor checks as briefed).

## Gates (run from clean current worktree)
- `corepack pnpm install` → up to date, install.sh OK.
- `corepack pnpm run build` → all 7 buildable workspaces build (tsc clean, db copies migrations to dist).
- `corepack pnpm run test` → PASS. `@agent-test/db` 2/2, `@agent-test/api` 3/3, 0 fail.
- `bash scripts/doctor.sh` → PASS, exit 0 (node/corepack/pnpm/.env all green).

## Independent OUTCOME-level probes (beyond the in-suite tests)
These assert persisted/observed outcomes, not just that an action fired.

- **R3 + R8 — persistence across a *fresh DB connection* (true "persists across restarts"):**
  Wrote runner/model/gate/run/attempt via one repository handle, dropped it, reopened a
  brand-new `createSqliteRepositories` on the same file. All records + every metadata field
  survived: model `ramGb`, run `durationMs`/`tokensInput`/`costUsd`/`artifactPath`/`error`,
  attempt `changedFiles`/`exitCode`. Filter outcomes intact: provider, capability, costTier,
  tag, and a negative provider filter (0 results). *(The in-suite tests never reopen the DB;
  this closes that gap.)*
- **R11 — auth fail-closed across ALL data routes:** unauthenticated GET on
  runners/models/gates/runs/attempts/`runs/:id/attempts` → 401; unauth POST + PATCH → 401.
  Valid login → 200 on data; logout → subsequent 401. Bad password → 401; malformed login
  body → 400 (fail closed). No password/secret value appears in any response body.
- **R11 — session integrity (HMAC tamper resistance):** forged cookie reusing a valid
  signature over a payload with `exp` extended to year 2286 → 401; garbage token → 401.
  Confirms the HMAC `verifySession` rejects payload tampering, not just expiry.
- **R12 — boundaries:** `better-sqlite3` appears only in `packages/db` (dep + import).
  No `child_process`/`spawn`/`execSync` anywhere in `apps/api` or core/db; the only `db.exec`
  calls are SQLite SQL execution inside `packages/db`, not OS shell. API consumes repository
  interfaces from `@agent-test/core`; nothing in `apps/api` touches SQLite directly.

## Deferral-policy scan (policy OFF)
Clean. No illegal TODO/FIXME/follow-up/dead-shim/@deprecated in implementation or B2 artifacts.
Two grep hits are false positives: a `.env.example` "Optional integration placeholders" config-slot
comment, and narrative in `changes.md` describing B1's prior placeholder state.

## Scope
B2 diff = core contracts, db migration/repos, api app+auth, tests, seed config, env, tsconfig.
No runner process execution, gate verifier execution, Angular UI, report export, or CF deployment. No creep.

## Requirement verdicts
- **R3 (B2 portion):** PASS — roster metadata persists via SQLite repos behind protected API; tags/filter/upsert work.
- **R8 (B2 portion):** PASS — run + attempt history persists with status/duration/cost/token/error/artifact/attempt fields.
- **R11:** PASS — data routes fail closed; login/logout/status work; HMAC-signed sessions; no secret disclosure.
- **R12:** PASS — repository boundary enforced; `better-sqlite3` confined to `packages/db`; no shell-out.

Autonomous decisions: none (validation only; no code changed).
