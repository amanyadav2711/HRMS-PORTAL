# HRMS design system

## Direction

HRMS — People & Operations. A quiet, structured workspace with a deep navy navigation rail, clean white surfaces, restrained blue accents, compact iconography and generous separation between tasks. The custom H mark and people-focused copy create an identity without decorative photography or fabricated company data. No fake avatars, notification counts or nonfunctional menus.

## Tokens

`src/styles/tokens.css` defines semantic CSS variables; `src/index.css` connects selected tokens to Tailwind v4 `@theme inline`. There is no legacy tailwind.config.js because v4 uses CSS configuration with `@tailwindcss/vite`.

| Role | Light | Dark |
| --- | --- | --- |
| Primary / hover | #2563EB / #1D4ED8 | #78A9FF / #9CBFFF |
| Accent | #6366F1 | #A5B4FC |
| Sidebar | #101B30 | #0A1120 |
| Background | #F7F9FC | #0C1423 |
| Surface | #FFFFFF | #131E30 |
| Text | #14213B | #EDF2FA |
| Secondary / muted | #475569 / #64748B | #C2CDDD / #9CACC3 |
| Border | #E2E8F0 | #2A374D |
| Success | #047857 | #6EE7B7 |
| Warning | #92400E | #FCD48D |
| Error | #B91C1C | #FDA4A4 |

Use semantic variables instead of duplicating light colors in components. Status combines text and color. Primary action text in dark mode uses dark ink for contrast. Focus uses a visible 3px primary ring with 4px offset.

## Typography and spacing

Inter is bundled locally with system fallbacks. Base body 14px; page heading 27–28px; modal heading 18px; card heading 15px; body/form/table 13–14px; supporting metadata approximately 12px; KPI values 30–32px with tabular numerals. Small uppercase eyebrow labels use tracking. Use concise headings, explanatory empty states, and no product claims unsupported by the backend.

Prefer a 4/8px spacing scale, with deliberate optical adjustments for compact data surfaces. Cards use 12px radius and subtle borders/shadows; controls use 7px; badge radius 5px. Avoid stacked ornamental gradients or glass surfaces. Use Lucide line icons consistently.

## Components

| Exports (`components/common`) | Use |
| --- | --- |
| Button | Primary, secondary, ghost, danger, sidebar; busy disables and announces |
| Input, Select, SearchInput, FormField | Native inputs and accessible labels/hints/errors |
| Card, StatCard, PageHeader, ChartContainer | Composable page hierarchy and surfaces |
| Badge, StatusBadge | Text-labeled semantic statuses |
| DataTable, Pagination | Responsive scroll region and client-side paging |
| Modal, Drawer, ConfirmDialog | Native dialog focus containment and dismiss/restore behavior |
| Dropdown | Animated disclosure of keyboard-accessible actions |
| Tooltip | Supporting hover/focus explanation, never the only control label |
| LoadingSpinner, Skeleton | Announced loading state and reduced-motion-friendly placeholders |
| EmptyState, ErrorState | Distinguish not loaded, empty, no matches and failed requests |
| ErrorBoundary | Recoverable reload/fallback surface |

## Motion and responsive rules

Timing foundation: micro 180ms, pages 280ms, optional spring stiffness 320/damping 30. Motion handles sidebar width, route entrance, overlay entrance, dropdown fade and button press; CSS handles hover and skeleton pulse. Use the shared tokens for future effects. Native dialog provides instant Escape/dismissal; no exit animation delays closing or focus restoration. Do not animate financial numbers or invent trends.

Desktop sidebar is 248px expanded/80px collapsed. Below 1024px, use the modal navigation drawer. Dashboard columns simplify below 1280px, stats become two columns below 768px, and content/forms/services become one column on mobile. Mobile buttons are at least 44px high. Tables scroll within their container without widening the page. Supported QA widths: 1920, 1440, 1024, 768 and 390px.

## Truthful state design

An em dash means unavailable/unloaded, not zero. A displayed zero comes only from a successful response. Configured service ports are not evidence of a running service. Gateway UP is not attendance/payroll UP. Employee and payroll workflows are source-integrated; live gateway availability is checked separately. Development fixture data exists only in tests. These conventions are mandatory for later phases.


## Phase 3 refinements

Compact workforce illustration replaces the original welcome block. Business metrics remain close to the page header. Architecture uses a wide visual area plus an ordinary HTML details panel, collapsing vertically on narrow screens. Layer colors distinguish frontend blue, gateway indigo, business blue, database teal and infrastructure slate; type/name text prevents reliance on color alone.

Financial summaries use tabular amounts, text-labeled paid/pending badges and a gross/deductions/net breakdown with restrained proportional bars. Forms keep native constraints and visible labels. Tables have sticky headers within bounded scroll regions; actions remain keyboard-accessible. Desktop details drawers use the right edge; mobile dialogs fit the viewport. Filter/action rows wrap rather than widening a mobile page. KPI tilt is mouse-only and capped at three degrees. See ANIMATION_SYSTEM.md for timing, reduction and 3D lifecycle.
