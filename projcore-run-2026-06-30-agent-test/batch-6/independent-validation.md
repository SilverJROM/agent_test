# Batch 6 Independent Validation

Validator should rerun:

- `corepack pnpm --filter @agent-test/report run test`
- `corepack pnpm run build`
- `corepack pnpm run test`
- `corepack pnpm run doctor`
- `corepack pnpm run smoke:local`

Expected smoke terminal line:

```text
[agent_test][smoke] PASS: authenticated generic run persisted, exported, and cleaned up
```

Scope checks:

- Confirm `scripts/smoke-local.mjs` uses `process.execPath` and `generic-cli`, not Kloo/OpenRouter/network providers.
- Confirm no new files were added under `packages/gates/fixtures`.
- Confirm no Cloudflare deploy/config/runtime was added.
- Confirm B6 has no UI source changes.
