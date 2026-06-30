# Requirement Matrix

| Req | Requirement | Batches | Status | Evidence |
| --- | --- | --- | --- | --- |
| R1 | Local-first agent test app | B1, B6 | partial | B1 scaffold verified: `corepack pnpm run build`, `corepack pnpm run test`, `bash scripts/doctor.sh` PASS |
| R2 | Configurable runner system | B4a, B4b | partial | B4a verified runner adapter package: generic CLI structured argv execution with templating, Kloo headless command construction, Kloo tmux metadata, unsupported/manual failures, no-shell process execution; B4b will wire profiles/listing to persisted run execution |
| R3 | Configurable model/agent roster | B2, B5 | partial | B2 verified: runner/model/gate metadata persists in SQLite behind protected API, including tags/filtering/upsert and fresh-connection persistence; UI roster filters remain B5 |
| R4 | Plug-and-play gates | B3a, B3b, B3c | verified | B3a verified manifest schema/loader and cheap fixtures; B3b verified isolated workspace/verifier execution, no-shell process calls, deterministic snapshots, cleanup, and allowed/protected/outside path enforcement; B3c verified four additional Cards gate packs load without backend code changes |
| R5 | Cards Gate 5/6 cleanroom pack | B3c | verified | B3c verified four cleanroom Cards fixtures: Lucky9 core, Pusoy Dos rules, Lucky9 table, and Pusoy Dos table; incomplete seeds fail deterministically; independent and reference known-good temp-copy probes pass 4/4 |
| R6 | Deterministic low-token initial gates | B3a | verified | B3a verified: cheap Gate 0/1 fixtures exist with deterministic prompts, low max attempts, and stop-on-failure defaults |
| R7 | Run execution and verification | B3b, B4a, B4b | partial | B3b verified package-level attempt primitives: duration/command/exit/log/verifier result, changed files, protected/outside edit failure, and cleanup; B4a verified adapter-level runner result capture for duration, command, argv, exit code, signal, timeout, log excerpts, and error; B4b connects adapters to persisted attempt tracking |
| R8 | Persistent results memory | B2, B6 | partial | B2 verified: run and run-attempt history persists with status, duration, cost, token, error, artifact, changed-file, and exit fields; exports remain B6 |
| R9 | Web UI | B5 | pending | |
| R10 | Installability and friend-friendly use | B1, B6 | partial | B1 install/start/doctor scaffold verified; final docs/e2e remain B6 |
| R11 | Simple local auth | B2 | verified | B2 verified: data routes fail closed without auth; login/logout/status work; HMAC tamper and bogus cookies rejected; no password/secret response leakage |
| R12 | Future Cloudflare portability | B1, B2, B3b, B4a, B4b | partial | B1 documented local-first with future CF boundaries; B2 verified repository boundary; B3b verified runner-agnostic gate execution primitives with no API/UI/DB coupling; B4a verified runner execution behind package adapters; B4b will wire adapters without frontend shelling |
