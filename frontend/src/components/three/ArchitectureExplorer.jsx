import { lazy, Suspense, useState } from 'react';
import { useReducedMotion } from 'motion/react';
import { Button, Card, ErrorBoundary, LoadingSpinner, Badge } from '../common';
import { useTheme } from '../../hooks/useTheme';
import { useSceneVisibility } from '../../hooks/useSceneVisibility';
import { architectureNodes, architectureEdges, simulationPath } from './architecture';
const Scene = lazy(() => import('./InteractiveScene'));
export function ArchitectureExplorer({ gatewayHealth }) {
  const [mode, setMode] = useState('2d');
  const [selected, setSelected] = useState('gateway');
  const [simulate, setSimulate] = useState(false);
  const [reset, setReset] = useState(0);
  const [zoom, setZoom] = useState(1);
  const reduced = useReducedMotion();
  const { theme } = useTheme();
  const { ref, active } = useSceneVisibility();
  const node = architectureNodes.find((item) => item.id === selected);
  return (
    <Card className="architecture-card">
      <div className="card-header">
        <div>
          <p className="eyebrow">SYSTEM EXPLORER</p>
          <h2>One connected people platform</h2>
          <p>Source-verified architecture · configured relationships, not live traffic</p>
        </div>
        <div className="page-actions">
          <Button
            variant={mode === '2d' ? 'primary' : 'secondary'}
            aria-pressed={mode === '2d'}
            onClick={() => setMode('2d')}
          >
            2D map
          </Button>
          <Button
            variant={mode === '3d' ? 'primary' : 'secondary'}
            aria-pressed={mode === '3d'}
            onClick={() => setMode('3d')}
          >
            Explore in 3D
          </Button>
        </div>
      </div>
      <div className="architecture-layout">
        <div>
          <div ref={ref} className="architecture-stage">
            {mode === '3d' ? (
              <ErrorBoundary
                fallback={
                  <p className="notice">
                    3D could not start. Choose the 2D map; all service details remain available
                    below.
                  </p>
                }
              >
                <Suspense fallback={<LoadingSpinner label="Loading 3D explorer…" />}>
                  {active ? (
                    <Scene
                      selected={selected}
                      onSelect={setSelected}
                      simulate={simulate}
                      reduced={Boolean(reduced)}
                      dark={theme === 'dark'}
                      reset={reset}
                      zoom={zoom}
                    />
                  ) : (
                    <p className="notice">3D paused while out of view.</p>
                  )}
                </Suspense>
              </ErrorBoundary>
            ) : (
              <svg
                viewBox="0 0 800 510"
                role="img"
                aria-label="Architecture connections: frontend to gateway; gateway to attendance and payroll; payroll to attendance via Feign; each service to its database; discovery, configuration and tracing infrastructure."
              >
                <defs>
                  <marker
                    id="arch-arrow"
                    markerWidth="6"
                    markerHeight="6"
                    refX="5"
                    refY="3"
                    orient="auto"
                  >
                    <path d="M0 0 L6 3 L0 6" fill="var(--text-muted)" />
                  </marker>
                </defs>
                {architectureEdges.map(([from, to, type], i) => {
                  const a = architectureNodes.find((n) => n.id === from).point;
                  const b = architectureNodes.find((n) => n.id === to).point;
                  return (
                    <line
                      key={i}
                      x1={a[0]}
                      y1={a[1]}
                      x2={b[0]}
                      y2={b[1]}
                      stroke={type === 'Feign' ? 'var(--accent)' : 'var(--border)'}
                      strokeWidth={type === 'Feign' ? 3 : 2}
                      strokeDasharray={
                        ['Discovery', 'Configuration', 'Tracing'].includes(type) ? '5 5' : undefined
                      }
                      markerEnd="url(#arch-arrow)"
                    />
                  );
                })}
                {architectureNodes.map((item) => (
                  <g key={item.id}>
                    <rect
                      x={item.point[0] - 72}
                      y={item.point[1] - 28}
                      width="144"
                      height="56"
                      rx="8"
                      fill="var(--surface)"
                      stroke={selected === item.id ? 'var(--primary)' : 'var(--border)'}
                      strokeWidth="2"
                    />
                    <text
                      x={item.point[0]}
                      y={item.point[1] - 3}
                      textAnchor="middle"
                      fill="var(--text)"
                      fontSize="12"
                    >
                      {item.name}
                    </text>
                    <text
                      x={item.point[0]}
                      y={item.point[1] + 16}
                      textAnchor="middle"
                      fill="var(--text-muted)"
                      fontSize="11"
                    >
                      {item.layer} · {item.port}
                    </text>
                  </g>
                ))}
              </svg>
            )}
          </div>
          {mode === '3d' && (
            <div className="scene-controls">
              <Button
                variant="secondary"
                onClick={() => setZoom((z) => Math.min(1.6, z + 0.2))}
                disabled={zoom >= 1.6}
              >
                Zoom in
              </Button>
              <Button
                variant="secondary"
                onClick={() => setZoom((z) => Math.max(0.6, z - 0.2))}
                disabled={zoom <= 0.6}
              >
                Zoom out
              </Button>
              <Button
                variant="secondary"
                onClick={() => {
                  setZoom(1);
                  setReset((r) => r + 1);
                }}
              >
                Reset camera
              </Button>
              <span>Drag to rotate · scroll to zoom</span>
            </div>
          )}
          <div className="scene-controls">
            <Button
              variant="secondary"
              aria-pressed={simulate}
              onClick={() => setSimulate(!simulate)}
            >
              {simulate ? 'Stop simulation' : 'Simulate payroll request'}
            </Button>
            <span>Illustrative simulation · not live distributed tracing</span>
          </div>
          {simulate && (
            <p className="simulation-caption" role="status">
              {simulationPath
                .map((id) => architectureNodes.find((n) => n.id === id).name)
                .join(' → ')}
              {reduced ? ' · Motion disabled by your preference.' : ''}
            </p>
          )}
          <div className="architecture-legend">
            <span>Solid: business requests / data access</span>
            <span>Indigo: Feign</span>
            <span>Dashed: discovery, configuration, tracing</span>
          </div>
        </div>
        <aside className="service-detail">
          <Badge>{node.layer}</Badge>
          <h3>{node.name}</h3>
          <p>{node.responsibility}</p>
          <dl>
            <div>
              <dt>Configured port</dt>
              <dd>{node.port}</dd>
            </div>
            <div>
              <dt>Technologies</dt>
              <dd>{node.technologies}</dd>
            </div>
            <div>
              <dt>Health</dt>
              <dd>{node.id === 'gateway' ? gatewayHealth || 'Not checked' : 'Not monitored'}</dd>
            </div>
          </dl>
          {node.url && (
            <a className="text-link" href={node.url} target="_blank" rel="noreferrer">
              Open {node.name} dashboard (local)
            </a>
          )}
          <h3>Connected relationships</h3>
          <ul>
            {architectureEdges
              .filter(([a, b]) => a === selected || b === selected)
              .map(([a, b, type], i) => (
                <li key={i}>
                  {architectureNodes.find((n) => n.id === a).name} →{' '}
                  {architectureNodes.find((n) => n.id === b).name} · {type}
                </li>
              ))}
          </ul>
        </aside>
      </div>
      <nav className="service-selector" aria-label="Select architecture service">
        {architectureNodes.map((item) => (
          <Button
            key={item.id}
            variant={selected === item.id ? 'primary' : 'secondary'}
            aria-pressed={selected === item.id}
            onClick={() => setSelected(item.id)}
          >
            {item.name}
          </Button>
        ))}
      </nav>
    </Card>
  );
}
