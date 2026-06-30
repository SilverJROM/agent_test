# Batch 3b Scenarios

## Scope

Requirements: R4, R7, R12.

This batch covers package-level gate workspace and verifier execution primitives only.

## Scenarios

- TS-3B-001: Creating a gate workspace copies a source directory into an isolated workspace, and edits in the workspace do not modify the source.
- TS-3B-002: Baseline and final workspace snapshots use deterministic relative file paths and content hashes.
- TS-3B-003: A verifier command that edits only manifest `allowedPaths` passes when the command exits successfully.
- TS-3B-004: A verifier command that edits manifest `protectedPaths` fails the attempt and reports the protected changed path.
- TS-3B-005: A verifier command that edits outside manifest `allowedPaths` fails the attempt and reports the outside-allowed changed path.
- TS-3B-006: Verifier commands execute with `child_process.spawn` without a shell and capture command, args, exit status, timeout state, duration, stdout excerpt, and stderr excerpt.
- TS-3B-007: Verifier failures and timeouts are reported deterministically.
- TS-3B-008: Workspace cleanup follows manifest cleanup behavior and explicit `keepWorkspace`.
- TS-3B-009: Absolute paths, `..` traversal, and workspace-escaping relative paths are rejected before workspace/path classification work proceeds.

## Out Of Scope Guard

No runner adapters, DB persistence, API routes, Angular UI, Cards Gate 5/6, report export, or Cloudflare behavior.
