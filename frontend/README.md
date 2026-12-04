# HRMS — People & Operations

Completed frontend phases 1–3 for the supplied Spring Boot microservices. React 19, Vite 7, JavaScript/JSX and Tailwind 4, with Motion, Recharts and optional Three.js / React Three Fiber / Drei experiences.

## Run locally

Use Node 22.12+ and npm. From `C:\Users\ay450\IdeaProjects\HRMS\frontend`:

```powershell
npm ci
npm run dev
```

Open http://localhost:5173. Defaults target the gateway at localhost:8080. `.env.example` documents optional configuration; do not overwrite an existing environment file. All business reads are explicit. No mutation runs on startup.

```powershell
npm run lint
npm test
npm run test:e2e
npm run build
npm run preview
```

Browser tests use installed Microsoft Edge and synthetic fixtures, not live records. Set `PLAYWRIGHT_CHANNEL=chrome` for installed Chrome, or install Playwright Chromium and set `PLAYWRIGHT_CHANNEL=chromium`.

## Features

- Employee directory with search, designation filter, sorting, pagination, add/register/edit/delete and scoped attendance/payroll histories.
- Confirmed attendance check-in/out, employee history/count and monthly summaries; dates and times retain backend-local meaning.
- Payroll generation, attendance preview, authoritative salary breakdown, pending edits/deletion, paid-status confirmation, details and local filters.
- Dashboard summaries and lazy financial/attendance charts from explicitly loaded responses. No seeded product data or invented totals.
- Responsive light/dark shell, keyboard-accessible dialogs, mobile navigation, loading/empty/error states and reduced-motion support.
- Compact decorative workforce scene and nine-node architecture explorer: opt-in 3D, accessible static views, details, rotation, zoom/reset and a clearly labeled request simulation.

## Integration and deployment

All business calls use the gateway. Payroll source is `backend/hrmspayroll`; its application name is `hrmspayrollservice`. The user-approved employee route `/v1/user/**` is in central gateway configuration. Restart Config Server and Gateway to load that change.

`API_GATEWAY_TARGET` configures only the Vite development proxy. `VITE_API_GATEWAY_ORIGIN` is an optional public gateway origin (no path suffix or secret). Production hosting needs `/v1/**` and `/actuator/health` reverse proxying plus SPA history fallback. `vite preview` is a local artifact preview, not production hosting.

Live checks found no gateway listening on port 8080. Source contracts and mocked browser workflows were verified; live end-to-end integration remains pending. Credential-verification endpoints do not create sessions or authorization. Public access to employee/payroll operations requires a separately designed backend security boundary.

See [status](docs/PROJECT_STATUS.md), [test report](docs/FINAL_TEST_REPORT.md), [deployment guide](docs/DEPLOYMENT_GUIDE.md), [API inventory](docs/API_INVENTORY.md), [architecture](docs/FRONTEND_ARCHITECTURE.md), [design](docs/DESIGN_SYSTEM.md), [animation](docs/ANIMATION_SYSTEM.md) and [persistent instructions](AGENTS.md).
