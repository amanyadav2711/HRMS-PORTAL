
> Current state: Phase 2 added the approved employee gateway route and the user supplied backend/hrmspayroll. See the Phase 2 verified update in API_INVENTORY.md; earlier missing-source/route notes below are historical.
# Three-phase implementation plan

## Phase 1 — foundation

- Inspect every supplied backend service and document all verified contracts and blockers.
- Create React/Vite JSX setup, compatible dependency lock, Tailwind v4 theme and bundled typography.
- Build responsive navigation, theme persistence, route structure, motion boundaries and reusable controls.
- Add gateway-only Axios modules, normalized errors, abortable reads and opt-in attendance previews.
- Provide honest pending employee/payroll pages, gateway health check and restrained lazy 3D architecture.
- Run lint, unit/contract tests, browser checks and production build; retain handover documentation.

See PROJECT_STATUS.md for actual outcomes rather than treating this plan as proof of completion.

## Phase 2 — business workflows

1. Read AGENTS.md and PROJECT_STATUS.md, then API_INVENTORY.md and blockers. Inspect backend deltas; do not redo unchanged analysis.
2. Obtain explicit approval before implementing the narrow employee gateway route proposal. Until then, continue attendance frontend work only. Do not bypass gateway using a direct microservice URL.
3. Once routed and live-tested, build employee directory with search/client pagination, details, add/update forms and confirm deletion. Respect password write-only behavior, optional fields and existing attendance FK deletion failures. No department/salary/status fields unless new source proves them.
4. Build check-in/out workflows with employee selection, loading locks, 404/409 handling and refresh after confirmed mutations. No automatic mutation retries; unknown timeout outcomes require refreshing before resubmission.
5. Improve monthly summary selection using verified employees, retaining required month/year rules and the present-day definition. Do not equate presence with salary entitlement.
6. Obtain payroll source. Inventory its exact contracts, DTOs, validation, error schema, salary/currency model, Feign calls and circuit breaker/fallback behavior before building payroll list/generation/detail. Request approval separately for genuinely necessary backend changes.
7. Use actual authentication architecture only if it is supplied/approved. Credential verification endpoints are not a login session. Keep the current workspace development-only until access control is resolved.
8. Verify live gateway integration with user-authorized test data; re-run lint/build and meaningful workflow tests. Update all affected documents.

## Phase 3 — interaction and visualization

Add compact opt-in workforce and microservice visualizations using the prepared LazyScene boundary, driven only by verified data or explicitly labeled architecture configuration. Add restrained card/layout interactions and chart refinements. Include keyboard/text alternatives, reduced-motion behavior, no hidden background rendering, WebGL failure fallback and performance measurement on mobile. Lazy-load only when visible/opted in; no persistent continuous render loop for idle diagrams.

## Release conditions

Production hosting, backend deployment, security changes, schema migration and payroll assumptions are not authorized by this frontend phase. Before release, define the real auth model, production reverse proxy/CORS, data sensitivity controls, timezone agreement, failure monitoring and any list-pagination scaling changes with the user. Track limitations without making frontend-only claims of security or backend correctness.

