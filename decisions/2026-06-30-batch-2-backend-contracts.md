---
date: 2026-06-30
project: agent_test
type: autonomous-call
trigger: batch-2 backend core implementation
source: codex55
priority: high
search_hooks: [sqlite, express, auth, repository-boundary]
---

**Decision:** Keep all shared domain types, payload validators, env parsing, and async repository interfaces in `packages/core`; keep `better-sqlite3` usage confined to `packages/db`; expose the API through an injectable Express app factory plus a startup bootstrap.

**Counterfactual:** Put route payload types and direct SQLite queries inside `apps/api`.

**Reasoning:** R12 requires a future control-plane split boundary. Central contracts let the API and DB packages evolve independently while preserving one validation source for metadata payloads.

**Impact:** `apps/api` depends on repository services instead of SQLite. DB tests can use temp files, and API tests can inject real repositories without starting a listener.

**Decision:** Require `AGENT_TEST_AUTH_SECRET` with at least 32 characters and reject startup without it.

**Counterfactual:** Generate an implicit process-local secret when the env var is missing.

**Reasoning:** A generated secret would invalidate sessions across restarts and hide a misconfigured local auth boundary. A clear startup validation error is safer and matches the approved brief.

**Impact:** `.env.example` documents the required secret. Existing local `.env` files need the value before starting the API server.
