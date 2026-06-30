# Batch-1 Independent Validation

Validator dispatch marker: `DISPATCH-batch-1-validator-374793-1782779499`
Batch: `batch-1`
Scope: Repository foundation re-validation for R1, R10, R12 only.

## Verdict

PASS

The prior TypeScript and pnpm/Corepack coherence gaps are cleared. The workspace builds and tests through `corepack pnpm`, doctor passes on this machine, package-level tests no longer call bare `pnpm run build`, and the scaffold remains within the B1 foundation scope.

## Required Rerun Commands

```bash
corepack pnpm run build
```

Result: PASS, exit `0`.

Summary:

```text
> agent_test@0.1.0 build /home/agjrom/websites/agent_test
> corepack pnpm -r --if-present run build

Scope: 7 of 8 workspace projects
apps/api build$ tsc -p tsconfig.json
apps/web build$ tsc -p tsconfig.json
packages/core build$ tsc -p tsconfig.json
packages/db build$ tsc -p tsconfig.json
packages/gates build$ tsc -p tsconfig.json
packages/report build$ tsc -p tsconfig.json
packages/runner build$ tsc -p tsconfig.json
...
Done
```

```bash
corepack pnpm run test
```

Result: PASS, exit `0`.

Summary:

```text
> agent_test@0.1.0 test /home/agjrom/websites/agent_test
> corepack pnpm -r --if-present run test

Scope: 7 of 8 workspace projects
apps/api test$ corepack pnpm run build
apps/web test$ corepack pnpm run build
packages/core test$ corepack pnpm run build
packages/db test$ corepack pnpm run build
packages/gates test$ corepack pnpm run build
packages/report test$ corepack pnpm run build
packages/runner test$ corepack pnpm run build
...
Done
```

```bash
bash scripts/doctor.sh
```

Result: PASS, exit `0`.

```text
[agent_test][doctor] node: v20.20.1
[agent_test][doctor] corepack: 0.34.6
[agent_test][doctor] pnpm: not on PATH, but available through 'corepack pnpm' (run: corepack pnpm -v)
[agent_test][doctor] found .env
[agent_test][doctor] PASS: environment ready for local-first startup
```

## Acceptance Checks

| Check | Result | Evidence |
| --- | --- | --- |
| TypeScript build coherence | PASS | Root `package.json` now includes `@types/node` and `packageManager: pnpm@9.15.4`; `corepack pnpm run build` exits `0`. |
| Workspace test coherence | PASS | `corepack pnpm run test` exits `0` across all 7 workspace packages. |
| Package-level test scripts avoid bare pnpm | PASS | All app/package `test` scripts use `corepack pnpm run build`; no `package.json` test script calls bare `pnpm run build`. |
| Doctor supports clean-machine Corepack path | PASS | `scripts/doctor.sh` passes with pnpm absent from `PATH` but available through Corepack. |
| Install script supports friend-friendly Corepack path | PASS | `scripts/install.sh` can activate `pnpm@9.15.4` through Corepack and installs via the resolved pnpm command. |
| Required env defaults remain present | PASS | `.env.example` includes local password, LAN bind host, ports, OpenRouter placeholder, Kloo command, and data/results/workspaces path settings. |
| No B1 scope creep | PASS | Source scan across `apps`, `packages`, and `scripts` found no DB schema/migration code, runner execution logic, gate execution engine, Angular screens, or Cloudflare runtime/deployment code. |

## Scope-Creep Scan

```bash
rg -n "sqlite|migration|CREATE TABLE|@angular|Component\\(|Routes|bootstrapApplication|Cloudflare|wrangler|D1|better-sqlite|drizzle|prisma|express|fastify|hono|child_process|spawn\\(|exec\\(" apps packages scripts -g '!**/dist/**' -g '!**/node_modules/**'
```

Result: no matches, exit `1` from ripgrep's no-match behavior.

## Conclusion

Batch-1 foundation corrections are verified locally for R1, R10, and R12.
