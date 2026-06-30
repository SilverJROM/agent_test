<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-1: Repository foundation for local-first agent_test

Batch ID: batch-1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R10, R12
North-star anchors: local-first app, friend-friendly install, future Cloudflare portability boundaries
Lifecycle: pre-live — Deferral policy: OFF. Read `~/.codex/skills/projcore/references/deferral-policy.md`. Under OFF: no TODO/FIXME, no "follow-up PR," no dead-code shims, no @deprecated markers without a queue.md row in THIS run. Uncertainty = STATUS: NEEDS-INFO, not a defer.

Estimated duration: SHORT — 25min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): medium
  Mode chord: codex effort medium · Grok effort medium · optional Claude thinking marker none
  Validator topology: 2-agent (validator=codex55)
  Why: repo scaffold and scripts touch multiple project surfaces but no hard runtime logic yet.

Context (from context-handoff.md):
Repo is empty except planning artifacts. Build local-first agent_test with Angular web, Node API, SQLite-ready package boundaries, Kloo/generic CLI runner support later, and Cards Gate 5/6 later. This batch only creates the foundation.

Requirements section (verbatim from og-requirements.md):
"R1. Local-First Agent Test App: Build agent_test as a local-first Linux/macOS web application that runs on the user's machine, can bind to the LAN, and focuses on testing coding agents and logging results."
"R10. Installability And Friend-Friendly Use: Make the project easy for another user to clone, install, diagnose, and run."
"R12. Future Cloudflare Portability: Keep boundaries compatible with a future Cloudflare control-plane split without implementing Cloudflare deployment now."

Observed (current state):
The repository has only coordinator planning files and no application scaffold.

Expected (acceptance criteria):
- Create a pnpm monorepo scaffold with `apps/web`, `apps/api`, `packages/core`, `packages/db`, `packages/gates`, `packages/runner`, `packages/report`, `gates`, `scripts`, `data`, `results`, and `workspaces`.
- Add root package scripts for install/dev/build/test/doctor/start where possible.
- Add TypeScript base config and package-level placeholders that compile or are ready for B2.
- Add `.env.example` with local password, ports, bind host, OpenRouter placeholder, Kloo command, and paths.
- Add README quickstart explaining local-first v1 and future CF boundary.
- Add executable scripts `scripts/install.sh`, `scripts/start.sh`, and `scripts/doctor.sh`.
- Do not implement database schema, runner logic, gate execution, or Angular screens in this batch.
- Keep generated/dependency folders out of git via `.gitignore`.

Likely files:
- package.json
- pnpm-workspace.yaml
- tsconfig.base.json
- .gitignore
- .env.example
- README.md
- apps/web/package.json
- apps/api/package.json
- packages/*/package.json
- scripts/install.sh
- scripts/start.sh
- scripts/doctor.sh

Scope:
- Implement only what's in this brief for Req#s R1, R10, R12.
- This is ONE atomic vertical slice (§1.4c): tight diff, provable by ~1-3 focused tests. If your PROPOSED plan is bigger, say so — propose a split, don't silently widen.
- Do not implement B2/B3/B4/B5 features.
- Surgical only. No "while I'm in here" scope creep.
- Robust polled assertions, not one-shot checks. Assert the OUTCOME, never just that an action fired.
- Escape valve: if the ideal proof is infeasible, fall back to the simpler proof and note it.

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
- projcore-run-2026-06-30-agent-test/batch-1/scenarios.md
- projcore-run-2026-06-30-agent-test/batch-1/changes.md
- projcore-run-2026-06-30-agent-test/batch-1/review.md
- projcore-run-2026-06-30-agent-test/batch-1/test-report.md
- projcore-run-2026-06-30-agent-test/batch-1/independent-validation.md
- decisions/<YYYY-MM-DD>-<slug>.md per §1.15 — MANDATORY for non-trivial autonomous calls.

---

## Streaming-order mandate

Your first tool call in every reply MUST be the `callbacks.md` append via the helper below. The first tool call BEFORE any prose tokens is mandatory.

## Callback emission — the ONLY sanctioned form

Use the helper. Do not hand-write redirection:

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

