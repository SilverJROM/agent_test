# Requirement Matrix

| Req | Requirement | Batches | Status | Evidence |
| --- | --- | --- | --- | --- |
| R1 | Local-first agent test app | B1, B6 | partial | B1 scaffold verified: `corepack pnpm run build`, `corepack pnpm run test`, `bash scripts/doctor.sh` PASS |
| R2 | Configurable runner system | B4 | pending | |
| R3 | Configurable model/agent roster | B2, B5 | partial | B2 verified: runner/model/gate metadata persists in SQLite behind protected API, including tags/filtering/upsert and fresh-connection persistence; UI roster filters remain B5 |
| R4 | Plug-and-play gates | B3 | pending | |
| R5 | Cards Gate 5/6 cleanroom pack | B3 | pending | |
| R6 | Deterministic low-token initial gates | B3 | pending | |
| R7 | Run execution and verification | B3, B4 | pending | |
| R8 | Persistent results memory | B2, B6 | partial | B2 verified: run and run-attempt history persists with status, duration, cost, token, error, artifact, changed-file, and exit fields; exports remain B6 |
| R9 | Web UI | B5 | pending | |
| R10 | Installability and friend-friendly use | B1, B6 | partial | B1 install/start/doctor scaffold verified; final docs/e2e remain B6 |
| R11 | Simple local auth | B2 | verified | B2 verified: data routes fail closed without auth; login/logout/status work; HMAC tamper and bogus cookies rejected; no password/secret response leakage |
| R12 | Future Cloudflare portability | B1, B2, B4 | partial | B1 documented local-first with future CF boundaries; B2 verified repository boundary with `better-sqlite3` confined to `packages/db` and no API/core shell-out; runner adapter boundary remains B4 |
