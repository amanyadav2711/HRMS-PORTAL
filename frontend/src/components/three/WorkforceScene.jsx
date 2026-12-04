import { lazy, Suspense, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Button, ErrorBoundary, LoadingSpinner } from '../common';
import { useTheme } from '../../hooks/useTheme';
import { useSceneVisibility } from '../../hooks/useSceneVisibility';
const Scene = lazy(() => import('./InteractiveScene'));
export function WorkforceScene() {
  const [enabled, setEnabled] = useState(false);
  const { ref, active } = useSceneVisibility();
  const { theme } = useTheme();
  const reduced = useReducedMotion();
  return (
    <section className="workforce-scene" aria-label="Decorative workforce illustration">
      <div>
        <p className="eyebrow">PEOPLE AT THE CENTER</p>
        <h2>A connected workplace</h2>
        <p>Abstract illustration, not an employee count.</p>
        <Button variant="secondary" aria-pressed={enabled} onClick={() => setEnabled(!enabled)}>
          {enabled ? 'Use static illustration' : 'Enable 3D illustration'}
        </Button>
      </div>
      <div ref={ref} className="workforce-stage">
        {enabled ? (
          <ErrorBoundary fallback={<p>3D unavailable. Your people workflows remain ready.</p>}>
            <Suspense fallback={<LoadingSpinner label="Loading illustration…" />}>
              {active && (
                <Scene mode="workforce" dark={theme === 'dark'} reduced={Boolean(reduced)} />
              )}
            </Suspense>
          </ErrorBoundary>
        ) : (
          <svg
            viewBox="0 0 260 140"
            role="img"
            aria-label="Three abstract people on a connected platform; decorative"
          >
            <path
              d="M30 95 130 45 230 95 130 135Z"
              fill="var(--primary-soft)"
              stroke="var(--border)"
            />
            {[80, 130, 180].map((x, i) => (
              <g key={x} transform={`translate(${x},${i === 1 ? 30 : 50})`}>
                <rect
                  x="-12"
                  y="23"
                  width="24"
                  height="35"
                  rx="9"
                  fill={i === 1 ? 'var(--accent)' : 'var(--primary)'}
                />
                <circle cy="12" r="10" fill={i === 1 ? 'var(--accent)' : 'var(--primary)'} />
              </g>
            ))}
          </svg>
        )}
      </div>
    </section>
  );
}
