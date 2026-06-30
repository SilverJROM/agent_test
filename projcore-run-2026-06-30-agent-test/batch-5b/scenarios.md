# Batch 5b Scenarios

## TS-B5B-001 Authenticated Run Launcher

Given an authenticated dashboard with active model and gate metadata, the run launcher shows active model and gate selects, max attempts, runner timeout milliseconds, keep workspace, and Run controls.

Expected:
- Selects contain only active models and active gates.
- Run is disabled while metadata loads, while execution is in progress, or when no active model/gate is available.
- Invalid numeric settings show clear validation text.

## TS-B5B-002 Execute Run Through API Boundary

Given valid launcher selections, submitting the launcher sends `POST /api/runs/execute` through `ApiClientService` with `{ modelId, gateId, settings }`.

Expected:
- Frontend does not call shells or runners directly.
- Optional settings map to `maxAttempts`, `runnerTimeoutMs`, and `keepWorkspace`.
- Failed API execution displays the returned error text.

## TS-B5B-003 Returned Run Detail

Given `POST /api/runs/execute` returns `{ run, attempts }`, the dashboard refreshes history, selects the returned run, and renders detail.

Expected:
- Detail shows run id, model, gate, status, duration, artifact path when present, and error when present.
- Attempt rows show attempt number, status, duration, exit code, verifier summary, changed/protected/outside counts, and concise log/error text.

## TS-B5B-004 Persisted Run Attempt Detail

Given an existing recent run row, selecting it loads attempts from `GET /api/runs/:runId/attempts`.

Expected:
- The row is visually selected.
- Attempt detail renders from persisted API data.
- The layout remains dense and usable on desktop and mobile.
