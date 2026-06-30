<!-- PROJCORE-STATUS-CONTRACT v2 -->
Batch-1 Validator: Repository foundation validation

Batch ID: batch-1
Plan: /home/agjrom/websites/agent_test/implementation-plan.md
Branch: main
Requirements assigned: R1, R10, R12
North-star anchors: local-first app, friend-friendly install, future Cloudflare portability boundaries
Lifecycle: pre-live — Deferral policy: OFF.

Estimated duration: SHORT — 15min

Effort tier (PROJCORE-PROPOSED — codex confirms or counter-proposes at PROPOSED): medium
  Mode chord: codex effort medium
  Validator topology: validator=codex55
  Why: validate scaffold, scripts, docs, and scope guard.

Context:
Spark implemented B1 foundation scaffold. Validate only B1 acceptance criteria. Do not implement fixes unless explicitly asked by projcore after reporting.

Requirements section:
"R1. Local-First Agent Test App: Build agent_test as a local-first Linux/macOS web application that runs on the user's machine, can bind to the LAN, and focuses on testing coding agents and logging results."
"R10. Installability And Friend-Friendly Use: Make the project easy for another user to clone, install, diagnose, and run."
"R12. Future Cloudflare Portability: Keep boundaries compatible with a future Cloudflare control-plane split without implementing Cloudflare deployment now."

Expected validation:
- Inspect changed files for B1 scope compliance.
- Verify root package/workspace/tsconfig are coherent.
- Verify required directories and package placeholders exist.
- Verify `.env.example` has local password, LAN bind, ports, OpenRouter placeholder, Kloo command, and path settings.
- Verify `scripts/install.sh`, `scripts/start.sh`, and `scripts/doctor.sh` exist and are executable.
- Run focused checks that are reasonable for foundation scaffold, such as `bash scripts/doctor.sh` and build/test scripts if dependencies are available. If install is needed and safe, run it.
- Confirm no DB schema, runner logic, gate execution, or Angular screens were implemented in B1.
- Write `projcore-run-2026-06-30-agent-test/batch-1/independent-validation.md` with PASS/FAIL and evidence.

Scope:
- Validator only. Do not modify source files except the independent-validation artifact.
- If you find a concrete issue, report it with file paths and command output summary.

Plan handshake protocol:
1. Read this brief and B1 artifacts.
2. Emit WORKING callback first.
3. Validate.
4. Emit REPRO-CLEARED-ON-LOCAL if B1 passes, or REPRO-STILL-PRESENT if it fails.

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

