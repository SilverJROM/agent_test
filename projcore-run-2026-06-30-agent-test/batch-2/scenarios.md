# Batch-2 Scenarios

## Proof obligations
- [x] R3: runners and model profiles can be created, listed, updated, tagged, and filtered through repository and API paths.
- [x] R8: runs and run attempts persist in SQLite with status, duration/cost/token fields, errors, artifact paths, and attempt metadata.
- [x] R11: API data routes reject unauthenticated callers; login creates an HMAC-signed cookie; logout clears access; status reports auth state without exposing secrets.
- [x] R12: core exports async repository interfaces and shared domain schemas; `packages/db` is the only package using `better-sqlite3`; API consumes repositories through the core boundary.
- [x] Config import: roster JSON import/upsert supports runners, models, and gates idempotently.
- [x] Scope guard: no runner process execution, gate verifier execution, Angular UI screens, report export, or Cloudflare deployment was implemented.

## Executed scenarios
- DB migration and repository test uses a temp SQLite file and verifies idempotent roster import.
- DB repository test persists runner, model, gate, run, and attempt metadata.
- API auth test verifies public health/status, protected metadata routes, login, session status, logout, and blocked access after logout.
- API metadata test verifies authenticated create/update/filter/list flows for runners, models, gates, runs, and attempts.
