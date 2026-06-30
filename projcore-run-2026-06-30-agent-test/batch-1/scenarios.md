# Batch-1 Scenarios

## Proof obligations
- [ ] `scripts/install.sh` exists and can be executed after cloning and running `pnpm install`.
- [ ] `scripts/start.sh` exists and starts workspace dev processes via root `pnpm run dev`.
- [ ] `scripts/doctor.sh` exists and reports dependency and env readiness.
- [ ] Root workspace manifest includes `apps/*` and `packages/*` packages.
- [ ] Root package exports the required scripts: install/dev/build/test/doctor/start.
- [ ] `.env.example` contains local bind/ports, local password, OpenRouter placeholder, Kloo command, and path values.
- [ ] Batch artifacts are written under `projcore-run-2026-06-30-agent-test/batch-1`.
