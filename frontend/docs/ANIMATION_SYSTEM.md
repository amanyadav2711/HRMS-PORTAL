# Animation system

## Principles

Motion supports comprehension without delaying operations. No animation invents business values, service health or live network traffic. Keep forms and tables stable; tilt is limited to KPI surfaces. Prefer opacity and transforms. Never animate a salary through intermediate fabricated amounts.

## Components and timing

- Shared tokens: `src/components/animations/tokens.js`, micro 180ms, page 280ms, optional spring stiffness 320/damping 30.
- PageTransition and Cards: restrained opacity entry; routes also use a small vertical offset. Reduced motion removes displacement.
- StatCard: actual value replacement fades, with at most three degrees of pointer tilt. Hover-capable mouse only; touch and reduced motion remain still.
- Modal/Drawer: short entrance; native Escape/dismissal restores focus immediately. Dropdown uses 150ms fade. Busy buttons and success toast supply feedback without celebration.
- PayrollBreakdown: ~300ms scaleX bars for returned gross salary, total deductions and net salary; accompanying formatted amounts are authoritative. Reduced motion renders the final bar immediately.
- CSS handles button hover/press, focus, skeleton and theme transitions. Reduced-motion rules disable continuous effects.

## 3D lifecycle

WorkforceScene and ArchitectureExplorer use lazy/Suspense boundaries and ErrorBoundary. Default SVG views require no WebGL. InteractiveScene uses Fiber Canvas, Drei OrbitControls/Line and procedural Three geometry; hover/selected labels are local canvas-texture sprites with disposal cleanup. HTML service selectors and details supply the accessible equivalent.

`useSceneVisibility` observes intersection and document visibility, unmounting GPU scenes while out of view/backgrounded. Canvas DPR is 1–1.5, low-power preference, no shadows/postprocessing. Architecture uses demand frames until simulation starts; reduced motion keeps it static. Workforce uses a small sine offset and gentle pointer rotation only while animation is allowed. Zoom/reset recreate the scene at the chosen camera distance. Theme changes update scene background.

Simulation moves a single particle along frontend → gateway → payroll → attendance → payroll → payroll database. It is illustrative, sends no requests and does not indicate live traces or successful payroll generation. The same route is available as text, including when reduced motion disables the particle.

## Extension rules

Preserve static recovery and ordinary HTML access to every essential detail. Keep 3D behind user opt-in, do not mount it in tables/forms, and do not add downloaded assets without a size benefit. Verify route changes, theme changes, offscreen unmount and console cleanliness. See FINAL_TEST_REPORT.md for measured checks and hardware/performance limits.

