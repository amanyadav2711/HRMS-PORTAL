import { useId } from 'react';
import { motion as Motion, useReducedMotion } from 'motion/react';
import { AlertCircle, ChevronLeft, ChevronRight, Inbox, LoaderCircle, Search } from 'lucide-react';

export function Button({
  variant = 'primary',
  className = '',
  busy = false,
  disabled,
  children,
  ...props
}) {
  return (
    <Motion.button
      type="button"
      whileTap={{ scale: 0.98 }}
      className={`button button-${variant} ${className}`}
      disabled={disabled || busy}
      aria-busy={busy || undefined}
      {...props}
    >
      {busy && <LoaderCircle size={16} className="spin" aria-hidden="true" />}
      {children}
    </Motion.button>
  );
}
export function Input({ className = '', ...props }) {
  return <input className={`input ${className}`} {...props} />;
}
export function Select({ className = '', children, ...props }) {
  return (
    <select className={`input select ${className}`} {...props}>
      {children}
    </select>
  );
}
export function FormField({ label, id, error, hint, children }) {
  return (
    <div className="form-field">
      <label htmlFor={id}>{label}</label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="field-error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
export function SearchInput({ label = 'Search', ...props }) {
  const id = useId();
  return (
    <div className="search-input">
      <label className="sr-only" htmlFor={id}>
        {label}
      </label>
      <Search size={17} aria-hidden="true" />
      <Input id={id} type="search" placeholder={label} {...props} />
    </div>
  );
}
export function Card({ className = '', children, ...props }) {
  return (
    <Motion.section
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.18 }}
      className={`card ${className}`}
      {...props}
    >
      {children}
    </Motion.section>
  );
}
export function Badge({ tone = 'neutral', children }) {
  return <span className={`badge badge-${tone}`}>{children}</span>;
}
export function StatusBadge({ status }) {
  const tones = {
    UP: 'success',
    DOWN: 'danger',
    Unknown: 'neutral',
    'Not checked': 'neutral',
    'Not connected': 'neutral',
    'Route missing': 'warning',
    'Source missing': 'warning',
    Present: 'success',
    'Checked out': 'neutral',
    'Checked in': 'success',
  };
  return <Badge tone={tones[status] || 'neutral'}>{status}</Badge>;
}
export function StatCard({ label, value = '—', detail, icon: Icon }) {
  const reduced = useReducedMotion();
  return (
    <Card
      className="stat-card"
      onPointerMove={(event) => {
        if (reduced || event.pointerType !== 'mouse' || !matchMedia('(hover: hover)').matches)
          return;
        const bounds = event.currentTarget.getBoundingClientRect();
        event.currentTarget.style.setProperty(
          '--tilt-x',
          `${((event.clientY - bounds.top - bounds.height / 2) / bounds.height) * -3}deg`,
        );
        event.currentTarget.style.setProperty(
          '--tilt-y',
          `${((event.clientX - bounds.left - bounds.width / 2) / bounds.width) * 3}deg`,
        );
      }}
      onPointerLeave={(event) => {
        event.currentTarget.style.setProperty('--tilt-x', '0deg');
        event.currentTarget.style.setProperty('--tilt-y', '0deg');
      }}
    >
      <div className="stat-label">
        <span>{label}</span>
        {Icon && <Icon size={18} aria-hidden="true" />}
      </div>
      <Motion.p
        key={String(value)}
        className="stat-value"
        initial={{ opacity: reduced ? 1 : 0.5 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.2 }}
      >
        {value}
      </Motion.p>
      <p className="stat-detail">{detail}</p>
    </Card>
  );
}
export function LoadingSpinner({ label = 'Loading…' }) {
  return (
    <span className="loading" role="status">
      <LoaderCircle className="spin" size={20} aria-hidden="true" />
      {label}
    </span>
  );
}
export function Skeleton({ className = '' }) {
  return <div className={`skeleton ${className}`} aria-hidden="true" />;
}
export function EmptyState({ icon: Icon = Inbox, title, description, action, compact = false }) {
  return (
    <div className={`empty-state ${compact ? 'compact' : ''}`}>
      <div className="empty-icon">
        <Icon size={25} strokeWidth={1.5} aria-hidden="true" />
      </div>
      <h3>{title}</h3>
      <p>{description}</p>
      {action}
    </div>
  );
}
export function ErrorState({
  title = 'We couldn’t load this information',
  message,
  onRetry,
  busy,
}) {
  return (
    <div className="error-state" role="alert">
      <AlertCircle size={20} aria-hidden="true" />
      <div>
        <h3>{title}</h3>
        <p>{message}</p>
      </div>
      {onRetry && (
        <Button variant="secondary" onClick={onRetry} busy={busy}>
          Try again
        </Button>
      )}
    </div>
  );
}
export function PageHeader({ eyebrow, title, description, action }) {
  return (
    <header className="page-header">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1 tabIndex={-1} id="page-title">
          {title}
        </h1>
        {description && <p>{description}</p>}
      </div>
      {action && <div className="page-actions">{action}</div>}
    </header>
  );
}
export function ChartContainer({ title, description, children, action }) {
  return (
    <Card className="chart-card">
      <div className="card-header">
        <div>
          <h2>{title}</h2>
          {description && <p>{description}</p>}
        </div>
        {action}
      </div>
      <div className="chart-body">{children}</div>
    </Card>
  );
}
export function DataTable({ columns, rows, rowKey = 'id', caption, empty, loading = false }) {
  if (loading)
    return (
      <div className="table-loading" role="status" aria-label="Loading records">
        {[0, 1, 2, 3].map((i) => (
          <Skeleton key={i} className="table-skeleton" />
        ))}
        <span className="sr-only">Loading records…</span>
      </div>
    );
  if (!rows.length)
    return (
      empty || (
        <EmptyState
          title="No records yet"
          description="Records will appear here when they are available."
        />
      )
    );
  return (
    <div className="table-scroll" role="region" aria-label={caption} tabIndex={0}>
      <table>
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr>
            {columns.map((column) => (
              <th scope="col" key={column.key}>
                {column.label}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[rowKey]}>
              {columns.map((column) => (
                <td key={column.key}>
                  {column.render ? column.render(row[column.key], row) : (row[column.key] ?? '—')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
export function Pagination({ page, pageSize, total, onChange }) {
  const pages = Math.max(1, Math.ceil(total / pageSize));
  return (
    <nav className="pagination" aria-label="Table pages">
      <span>
        {total
          ? `${(page - 1) * pageSize + 1}–${Math.min(page * pageSize, total)} of ${total}`
          : '0 records'}
      </span>
      <div>
        <Button
          variant="ghost"
          aria-label="Previous page"
          disabled={page <= 1}
          onClick={() => onChange(page - 1)}
        >
          <ChevronLeft size={16} />
        </Button>
        <span>
          Page {page} of {pages}
        </span>
        <Button
          variant="ghost"
          aria-label="Next page"
          disabled={page >= pages}
          onClick={() => onChange(page + 1)}
        >
          <ChevronRight size={16} />
        </Button>
      </div>
    </nav>
  );
}
