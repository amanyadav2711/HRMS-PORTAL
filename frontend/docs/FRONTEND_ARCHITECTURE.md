# Frontend architecture — final phases 1–3

## Structure

React 19 functional components and hooks, JavaScript/JSX, Vite 7 and Tailwind 4. Routes are lazy and share DashboardLayout plus the controls exported by `src/components/common`. Semantic CSS tokens are in `src/styles/tokens.css`; responsive component rules are in `src/index.css`. Inter fonts are bundled locally.

`src/api` contains the single Axios client, gateway-origin validation, normalized errors and domain wrappers. `src/hooks/useRequest.js` aborts superseded/unmounted reads and rejects stale responses. `src/pages` contains dashboard, employees, attendance, monthly attendance, payroll, service status and unknown-route recovery. The payroll page exports the generation route, using `components/payroll/PayrollForm` and `PayrollBreakdown`. `components/employees/EmployeePicker` supports both manual IDs and explicitly loaded directory choices.

## Routes and state

BrowserRouter routes: `/`, `/employees`, `/attendance`, `/monthly-attendance`, `/payroll`, `/payroll/generate`, `/service-status`. Hosting must serve index.html for frontend deep links after handling API routes.

Theme context persists only `hrms-theme`; employee records, passwords and tokens are not persisted. All business reads are explicit user actions. Local React state holds filters, paging and snapshots. Dashboard metrics use their own loaded datasets; unavailable values remain dashes. A previously loaded response is not live monitoring. The backend has no paginated list contract, so sorting/filtering/paging are client-side and will need backend support for large datasets.

## Business integration

All business calls use source-defined `/v1/...` paths through the API gateway, preserving paths. `VITE_API_GATEWAY_ORIGIN` defaults to same origin; an optional HTTP(S) origin is validated to reject credentials, suffixes, queries and fragments. Development proxy target is `API_GATEWAY_TARGET`, default localhost:8080. No browser request bypasses the gateway for attendance or payroll.

Employee create/update payloads include only source fields, never returned IDs or stored passwords. Empty edit passwords are omitted. Attendance writes require confirmation; no automatic mutation retries occur. Payroll sends exactly the seven request DTO fields, never manual presentDays, and renders backend-returned money values. Salary previews are scoped to matching employee/month/year. Paid records have no edit/delete controls; marking paid changes status, not a bank transfer. Ambiguous failures require checking records before retrying.

The client times out after 10 seconds. ApiError normalizes messages/status/code/field errors, redacts generic 5xx details and recognizes cancellation. Lists reject malformed non-array responses. No fabricated authentication headers, tokens or sessions exist. The two credential-check APIs do not establish access control; there is no misleading login flow.

## Visual and accessibility architecture

Motion supplies page/card entrances, dropdown fades, overlays, KPI value fades and salary bars. CSS provides small hover/press effects. Reduced motion removes positional/continuous animation. Dialogs use native modal focus containment plus explicit Tab wrapping and focus restoration. Labels, semantic tables, skip navigation, route focus, text statuses, visible rings and keyboard-accessible service selectors remain available independently of canvas.

`components/three/architecture.js` describes nine verified service/database nodes and sixteen configured connections. ArchitectureExplorer defaults to an SVG map and HTML details. WorkforceScene defaults to a decorative SVG. Both lazily import InteractiveScene only after opting in and when visible. That shared module owns procedural geometry, sprites, OrbitControls, lines and illustrative flow particles. No model/font/CDN download is needed. GPU scenes unmount offscreen or in hidden tabs. The static alternative and normal HTML controls remain usable after a WebGL failure.

## Performance and limits

Pages, charts and 3D load separately. DPR is capped at 1.5; no expensive shadows/postprocessing. Architecture demand-renders unless simulation is enabled; workforce idle motion runs only while visible and allowed. All optional 3D resources share one chunk (~920 kB minified / 249 kB gzip in the final build), which triggers Vite's default 500 kB advisory. It is not part of initial page loading; this is an explicit optional-feature cost, not a certified mobile frame-rate target. Keep the static default on low-power devices. Entry JS is approximately 423 kB / 137 kB gzip; chart library is lazy (~421 kB / 122 kB gzip).

Actual live integration, hardware-specific performance, screen-reader certification and production hosting are separate from the completed source-contract and mocked browser verification. See FINAL_TEST_REPORT.md and DEPLOYMENT_GUIDE.md.
