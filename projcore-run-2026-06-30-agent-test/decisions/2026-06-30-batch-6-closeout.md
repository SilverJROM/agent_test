---
source: codex/dev
date: 2026-06-30
batch: batch-6
requirements: [R1, R8, R9, R10, R12]
---

# Batch 6 Closeout Boundaries

## Decision

Keep report generation as pure package helpers and keep local smoke validation in `scripts/smoke-local.mjs` over the built in-process API app with a deterministic `generic-cli` runner.

## Counterfactual

Expose report export through a new API route or make smoke launch the full web/API dev servers.

## Reasoning

B6 needed a friend-runnable closeout path without new backend contracts, real provider calls, or UI redesign. Pure report helpers can be tested independently and reused later by API/UI/export surfaces. The in-process API smoke exercises auth, execution, persistence, report export, artifacts, and cleanup without adding port coordination or a real model dependency.

## Consequences

- `smoke:local` builds first, then imports built packages to validate the same compiled code users run.
- Export helpers remain deterministic and database-free.
- Cloudflare portability stays as a boundary note; no Cloudflare runtime was added.
