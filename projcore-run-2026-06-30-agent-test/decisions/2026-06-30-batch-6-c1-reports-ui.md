# Decision: Expose Reports Through Authenticated API And Dashboard Panel

Date: 2026-06-30

## Decision

Expose report exports through authenticated `GET /api/reports` and an Angular Reports panel while keeping all markdown, CSV, and JSON formatting in `@agent-test/report`.

## Rationale

- B6 already established pure package-level report exporters.
- The correction requirement is to make those exports reachable from the API and dashboard.
- Keeping the Angular panel as a consumer of returned content avoids duplicated export logic and preserves the local-first separation between report generation and UI preview.

## Consequences

- The API now depends on `@agent-test/report`.
- The dashboard can generate markdown, CSV, and JSON previews from persisted repository data.
- Future download/copy affordances can use the same API response without changing report formatting ownership.
