# Batch 5a Angular Shell Decisions

## Decision

Use a standalone Angular 19.2.14 application in `apps/web`, served by Angular CLI with a same-origin `/api` dev proxy and tested with Angular production build plus focused Node-based frontend helper tests.

## Why

The brief requires a real Angular local UI but does not require a large generated Angular workspace. Standalone Angular keeps the file set small, fits the existing monorepo package layout, and avoids adding router or state-management layers before the dashboard needs them.

Angular 22 resolved first, but it requires TypeScript 6. The existing monorepo is TypeScript 5.x. Pinning Angular 19.2.14 with TypeScript 5.8.3 preserves compatibility while still providing a maintained standalone Angular setup.

The API currently has no CORS middleware. Defaulting the UI API base to `/api` and adding an Angular dev proxy keeps local browser use working without backend route or middleware changes. Users can still persist a full localhost or LAN API base when their environment serves/proxies it compatibly.

## Consequences

- `scripts/start.sh` can continue starting web and API side by side.
- The frontend remains read-only for B5a and only calls API endpoints.
- Production build and focused tests run through existing pnpm workspace commands.

