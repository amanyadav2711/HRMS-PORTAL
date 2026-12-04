import { lazy, Suspense } from 'react';
import { ErrorBoundary, EmptyState, LoadingSpinner } from '../common';
const SceneCanvas = lazy(() => import('./SceneCanvas'));
// Opt-in mounting boundary for Phase 3. No current page mounts a WebGL scene.
export function LazyScene({ enabled = false, label = 'Interactive visualization', children }) {
  if (!enabled)
    return (
      <EmptyState
        title="Visualization not enabled"
        description="Interactive 3D is planned for Phase 3."
      />
    );
  return (
    <ErrorBoundary
      fallback={
        <EmptyState
          title="3D is unavailable on this device"
          description="Use the accessible information alongside this visualization."
        />
      }
    >
      <Suspense fallback={<LoadingSpinner label="Preparing visualization…" />}>
        <div role="img" aria-label={label} style={{ height: 280 }}>
          <SceneCanvas>{children}</SceneCanvas>
        </div>
      </Suspense>
    </ErrorBoundary>
  );
}
