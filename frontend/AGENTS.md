# HRMS frontend — persistent instructions

## Scope and protection

- Work inside `frontend/`. Never modify backend sources/configuration/POMs, schemas, routes, security, business logic or architecture without the user's explicit approval.
- Do not delete existing files or overwrite unrelated work. Inspect current changes first; this workspace did not have a root Git repository during Phase 1.
- Do not print, copy, commit or put database credentials/private backend configuration into frontend code, docs, environment files, logs or screenshots. VITE-prefixed values are public.
- Read `docs/PROJECT_STATUS.md`, `docs/API_INVENTORY.md`, and `docs/BACKEND_ANALYSIS.md` before extending workflows. Source is authoritative. Recheck changed backend files, not every unchanged file.

## Critical facts

- Five services now exist. Payroll source was supplied in backend/hrmspayroll during Phase 2; inspect its DTOs and calculation rules.
- Gateway includes attendance, payroll and the explicitly approved employee /v1/user/** route. Separate /v1/login remains unrouted.
- Credentials are BCrypt-verified, but no auth session/JWT/access-control contract exists. Do not invent login, role checks, token storage or logout.
- Employee has id/name/email/designation/stack and write-only password. No department, salary, active status or start date.
- Monthly attendance counts distinct present/check-in dates, not paid days; backend LocalDateTime has no timezone. Payroll calculations remain backend-authoritative; do not accept manual presentDays.

## Implementation conventions

- React hooks, JavaScript/JSX, Vite, Tailwind v4; no TypeScript/Redux unless the user changes requirements.
- Use one Axios client in `src/api/client.js` and gateway-only business paths. Never route around a missing gateway predicate by calling a microservice directly.
- Use source-defined `/v1/...` paths once; API base is an origin, not an `/api` or `/v1` prefix. Keep environment example free of secrets.
- Keep package-lock.json and use npm ci. Node >=22.12.0. Prefer compatible major versions already installed over gratuitous upgrades.
- Shared UI exports live in `components/common`; keep labels, focus rings, keyboard behavior, native dialog focus containment, scroll locks and return focus intact.
- Tokens in `styles/tokens.css`, Tailwind theme bridge and responsive styles in `index.css`; Inter is locally bundled. Maintain light/dark contrast and responsive widths 1920/1440/1024/768/390.
- Respect reduced motion; use Motion timing conventions. Recharts is lazy. Three/Fiber/Drei only behind opt-in lazy boundaries; dashboard and architecture scenes unmount offscreen and preserve SVG/HTML alternatives.
- Separate loading, empty, filtered-empty, failure and prior-data states. A dash means unavailable, never zero. Use only real responses for metrics; no product seed data or fake controls.
- Do not persist employee data or credentials in localStorage. Theme is the only persisted frontend preference today.
- Cancel superseded reads, never auto-retry mutations. Do not log raw backend responses or show stack traces/HTML errors.

## Completion and handover

- Run `npm run lint`, `npm test`, `npm run build`; run `npm run test:e2e` for UI workflow changes if browser runtime is available.
- E2E fixtures are explicitly synthetic and test-only; do not mistake them for live gateway validation.
- Do not start backend services for frontend checks without assessing existing `ddl-auto=update` and user authorization.
- Update PROJECT_STATUS.md with completed/remaining work, exact checks and limits, changed files and the next session's concrete instructions. Update API inventory when verified backend contracts change.
- No deployment or messages to other people are implied by this local frontend task.


