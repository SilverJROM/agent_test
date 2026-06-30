# Batch 5a Scenarios

## TS-5A-001 Authenticated Dashboard Shell

Given the API is running with local auth enabled and seeded metadata
When a user opens the web app, confirms the API base, enters the local password, and logs in
Then the first authenticated screen shows the `agent_test` header, API authenticated status, logout action, summary counts, and metadata lists for models, runners, gates, and recent runs.

Coverage:
- `apps/web/src/app/app.component.ts`
- `apps/web/src/app/app.component.html`
- `apps/web/src/app/api-client.service.ts`
- Screenshot: `screenshots/dashboard-authenticated.png`
- Screenshot: `screenshots/dashboard-authenticated-mobile.png`

## TS-5A-002 API Base Persistence And LAN-Friendly Normalization

Given the user edits the API base field
When the value is blank, same-origin, localhost, or LAN-style origin
Then the UI normalizes the value to a usable API path and persists it in local storage.

Coverage:
- `apps/web/src/app/api-base.ts`
- `apps/web/src/app/api-base.test.ts`

## TS-5A-003 Dashboard Counts And Recent Run Display Helpers

Given API responses for models, runners, gates, and runs
When the dashboard prepares count and recent-run display state
Then counts reflect the real list lengths, runs sort newest first, and status/duration display helpers produce stable labels.

Coverage:
- `apps/web/src/app/dashboard-view-model.ts`
- `apps/web/src/app/dashboard-view-model.test.ts`

