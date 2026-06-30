# Batch 5a Test Report

## Commands

- `corepack pnpm --filter @agent-test/web run build` — PASS
- `corepack pnpm --filter @agent-test/web run test` — PASS, 6 frontend helper tests
- `corepack pnpm run build` — PASS
- `corepack pnpm run test` — PASS
- `bash scripts/doctor.sh` — PASS

## Browser Smoke

Runtime:
- API: `127.0.0.1:3000`
- Web: `127.0.0.1:4200`
- API base: `/api` through Angular dev proxy
- Password: local `.env` password
- Auth secret: explicit process env value for smoke run

Checks:
- `GET /api/auth/status` through web origin returned `{"authenticated":false}` before login.
- `POST /api/auth/login` through web origin returned `{"authenticated":true}`.
- Authenticated `GET /api/models` through web origin returned seeded model metadata.
- Browser login rendered dashboard with seeded model, runners, gate, counts, logout action, and empty recent runs state.

Screenshots:
- `screenshots/dashboard-authenticated.png`
- `screenshots/dashboard-authenticated-mobile.png`

