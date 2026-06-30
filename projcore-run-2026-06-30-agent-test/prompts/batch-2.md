<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-2: Backend API, auth, SQLite schema, and repository layer

Batch ID: batch-2
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R3, R8, R11, R12
North-star anchors: local-first app, persistent roster/history, future CF repository boundary
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: MEDIUM — 45min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): high
  Mode chord: codex effort high · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=opus)
  Why: schema, auth boundary, API, and repository abstraction touch multiple module boundaries.

Context (from context-handoff.md):
B1 created and validated the local-first pnpm monorepo scaffold. B2 must add backend core only. Do not implement runner execution, gate execution, Angular UI, reports, or Cloudflare deployment.

Co-planner decision summary from Opus:
- Use Express for thin local Node API.
- Use `better-sqlite3` only inside `packages/db`.
- Put pure async repository interfaces, domain types, config schemas, and zod validators in `packages/core`.
- Use hand-rolled numbered SQL migrations tracked in `schema_migrations`.
- Use stateless HMAC-signed cookie auth from `AGENT_TEST_LOCAL_PASSWORD`; guard all `/api/*` except `/api/health` and login/status as appropriate.
- Implement idempotent config import from JSON for initial runners/models/gates metadata; no runner/gate execution in B2.

Requirements section (verbatim from og-requirements.md):
"R3. Configurable Model/Agent Roster: Allow users to define, view, tag, and filter agents/models."
"R8. Persistent Results Memory: Persist all previous tests so users can tell what was tested and who passed/failed."
"R11. Simple Local Auth: Protect the local UI/API with a simple password/session gate."
"R12. Future Cloudflare Portability: Keep boundaries compatible with a future Cloudflare control-plane split without implementing Cloudflare deployment now."

Observed (current state):
`apps/api` and `packages/db/core` are placeholders. B1 build/test/doctor pass. There is no schema, API server, auth, or repository layer.

Expected (acceptance criteria):
- Add dependencies needed for B2 only: Express, cookie handling if needed, zod, better-sqlite3, and type/test deps.
- `packages/core` exports:
  - domain types for runners, models, gates, runs, attempts, app config
  - zod schemas for create/update/import payloads and env/config parsing
  - async repository interfaces
- `packages/db` exports:
  - SQLite connection/config factory
  - migration runner using numbered SQL files
  - initial migration with tables: `schema_migrations`, `runners`, `models`, `gates`, `runs`, `run_attempts`
  - repositories implementing the core interfaces with Promise-returning methods
  - idempotent seed/import helpers for runner/model/gate metadata
- `apps/api` exports/starts an Express API with:
  - `GET /api/health`
  - `POST /api/auth/login`
  - `POST /api/auth/logout`
  - `GET /api/auth/status`
  - protected list/create/update endpoints for runners, models, gates, runs, attempts as B2-safe metadata only
  - no runner process execution and no gate verifier execution
- Simple local auth:
  - password from `AGENT_TEST_LOCAL_PASSWORD`
  - HMAC-signed token/cookie with expiry using `AGENT_TEST_AUTH_SECRET` or local fallback validation error
  - constant-time compare for password where practical
  - API does not expose raw secrets
- Config/import:
  - Add example config file for seed runners/models/gates metadata.
  - Add API or CLI-safe function to import/upsert metadata; normal app startup may seed examples only if configured.
- Tests:
  - DB migration/repository tests use a temp SQLite file.
  - API auth/status/metadata route tests.
  - `corepack pnpm run build` PASS.
  - `corepack pnpm run test` PASS.
  - `bash scripts/doctor.sh` PASS.
- Required batch artifacts are written under `projcore-run-2026-06-30-agent-test/batch-2/`.

Likely files:
- packages/core/src/index.ts
- packages/db/src/index.ts
- packages/db/migrations/001_init.sql
- packages/db/package.json
- apps/api/src/main.ts
- apps/api/package.json
- configs/roster.example.json
- .env.example
- project_specs.md if command docs need a narrow update
- tests within apps/api or packages/db

Scope:
- Implement only what's in this brief for Req#s R3, R8, R11, R12.
- This is a high-tier vertical slice but still bounded to backend core and metadata persistence.
- Do not implement runner execution, shelling out, tmux, Kloo invocation, gate workspace/verifier execution, Angular UI screens, reports, or Cloudflare deployment.
- Do not store raw OpenRouter keys or local password in SQLite.
- No "while I'm in here" scope creep.

Plan handshake protocol (MANDATORY before implementation):
1. Read this brief in full. Read referenced files.
2. Reply with PROPOSED: mechanism-level diagnosis + planned files + risks + estimate confirmation.
3. Confirm or counter-propose the effort tier (one-line "why"). Higher wins on conflict.
4. End reply with: STATUS: PROPOSED — <one-line approach> · complexity: <confirmed-or-counter> · why: <one line>.
5. Wait for projcore APPROVED-PLAN before writing code.
6. If REVISE-PLAN returned, address gaps, re-emit STATUS: PROPOSED.

After APPROVED-PLAN:
7. Implement at the agreed mode chord.
8. Reply with STATUS: DONE — <one-line summary> when build + targeted tests green.

Required artifacts:
- projcore-run-2026-06-30-agent-test/batch-2/scenarios.md
- projcore-run-2026-06-30-agent-test/batch-2/changes.md
- projcore-run-2026-06-30-agent-test/batch-2/review.md
- projcore-run-2026-06-30-agent-test/batch-2/test-report.md
- projcore-run-2026-06-30-agent-test/batch-2/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md for non-trivial autonomous calls.

---

## Streaming-order mandate

Your first tool call in every reply MUST be the `callbacks.md` append via the helper below. The first tool call BEFORE any prose tokens is mandatory.

## Callback emission — the ONLY sanctioned form

Use the helper:

```
PROJCORE_CALLBACKS_FILE=/home/agjrom/websites/agent_test/projcore-run-2026-06-30-agent-test/callbacks.md \
  ~/.codex/skills/projcore/lib/projcore-emit-status.sh <role> <batch-id> <STATE> "<note>"
```

The callback line template is: [projcore callback] <role> <batch-id> STATUS:

## Role-scoped closed enum

```
implementer states: PROPOSED | REVISE-PLAN | WORKING | DONE | BLOCKED | NEEDS-INFO
validator states:   WORKING | REPRO-CONFIRMED | REPRO-FAILED | REPRO-CLEARED-ON-LOCAL | REPRO-STILL-PRESENT | BLOCKED | NEEDS-INFO
```

NEVER emit coordinator-only states: APPROVED-PLAN | GATE-REOPEN | ACK

