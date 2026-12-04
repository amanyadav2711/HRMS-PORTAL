import { lazy, Suspense } from 'react';
import { BusinessOverview } from '../components/dashboard/BusinessOverview';
import { Link } from 'react-router-dom';
import {
  CalendarDays,
  CalendarCheck2,
  UsersRound,
  Wallet,
  RefreshCw,
  CircleHelp,
  BookOpen,
  Check,
} from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  ChartContainer,
  EmptyState,
  ErrorState,
  LoadingSpinner,
  PageHeader,
  StatCard,
} from '../components/common';
import { AttendanceTable } from '../components/attendance/AttendanceTable';
import { attendanceApi } from '../api/attendance';
import { useDashboardData } from '../hooks/useDashboardData';
import { formatNumber } from '../utils/format';
const AttendanceChart = lazy(() => import('../components/dashboard/AttendanceChart'));

export default function DashboardPage() {
  const { data, error, loading, run, updatedAt } = useDashboardData(attendanceApi.list);
  const records = Array.isArray(data) ? data : [];
  const hasData = data !== null;
  const sorted = [...records].sort((a, b) =>
    (b.inTime || b.attendancedate || '').localeCompare(a.inTime || a.attendancedate || ''),
  );
  return (
    <>
      <PageHeader
        eyebrow="YOUR PEOPLE. ONE WORKSPACE."
        title="Workspace overview"
        description="A clearer view of your people and everyday operations."
        action={
          <span className="date-chip">
            <CalendarDays size={16} aria-hidden="true" />
            {new Intl.DateTimeFormat('en', {
              day: 'numeric',
              month: 'short',
              year: 'numeric',
            }).format(new Date())}
          </span>
        }
      />
      <div className="stats-grid attendance-stats">
        <StatCard
          label="Attendance records"
          icon={CalendarCheck2}
          value={hasData ? formatNumber(records.length) : undefined}
          detail={hasData ? 'All returned attendance records' : 'Waiting for attendance data'}
        />
        <StatCard
          label="Open check-ins"
          icon={CalendarDays}
          value={
            hasData
              ? formatNumber(records.filter((row) => row.inTime && !row.outTime).length)
              : undefined
          }
          detail={hasData ? 'Across all loaded dates' : 'No attendance loaded yet'}
        />
      </div>
      <BusinessOverview />
      <div className="dashboard-grid">
        <div className="dashboard-primary">
          <ChartContainer
            title="Attendance activity"
            description={
              hasData
                ? 'Check-ins across the last seven recorded dates'
                : 'Your workforce activity, at a glance'
            }
            action={
              <Badge tone={hasData ? 'success' : 'neutral'}>
                {hasData ? 'Loaded records' : 'Awaiting data'}
              </Badge>
            }
          >
            {records.length ? (
              <Suspense fallback={<LoadingSpinner label="Loading chart…" />}>
                <AttendanceChart records={records} />
              </Suspense>
            ) : (
              <EmptyState
                compact
                icon={CalendarCheck2}
                title={hasData ? 'No attendance recorded yet' : 'Every workday starts here'}
                description={
                  hasData
                    ? 'Your backend returned an empty attendance list.'
                    : 'Attendance activity appears here when the service is available.'
                }
                action={
                  <Button variant="secondary" onClick={() => run()} busy={loading}>
                    <RefreshCw size={15} />
                    Refresh attendance
                  </Button>
                }
              />
            )}
          </ChartContainer>
          <Card>
            <div className="card-header">
              <div>
                <h2>Recent attendance</h2>
                <p>
                  {updatedAt
                    ? `Loaded at ${updatedAt.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })} · Server-local record times`
                    : 'The latest records from your attendance service'}
                </p>
              </div>
              <Link className="text-link" to="/attendance">
                View attendance
              </Link>
            </div>
            {error && <ErrorState message={error.message} onRetry={() => run()} busy={loading} />}
            <AttendanceTable
              rows={sorted.slice(0, 5)}
              loading={loading}
              empty={
                <EmptyState
                  compact
                  icon={UsersRound}
                  title={hasData ? 'Your attendance list is empty' : 'A place for every workday'}
                  description={
                    hasData
                      ? 'New check-ins will appear after refreshing.'
                      : 'Attendance records will appear here once loaded.'
                  }
                />
              }
            />
          </Card>
        </div>
        <aside className="dashboard-secondary">
          <Card className="getting-started">
            <div className="card-header">
              <h2>Make yourself at home</h2>
              <BookOpen size={18} className="muted" />
            </div>
            <p className="card-intro">One connected space for the work behind your workforce.</p>
            <div className="setup-step">
              <span className="step-icon complete">
                <Check size={16} />
              </span>
              <div>
                <strong>Daily operations</strong>
                <p>Manage profiles, record attendance, and review payroll.</p>
              </div>
            </div>
            <Link to="/attendance" className="setup-step">
              <span className="step-icon">
                <CalendarCheck2 size={17} />
              </span>
              <div>
                <strong>Explore attendance</strong>
                <p>Load records and review check-ins.</p>
              </div>
              <ChevronMark />
            </Link>
            <Link to="/employees" className="setup-step">
              <span className="step-icon">
                <UsersRound size={17} />
              </span>
              <div>
                <strong>Bring your people together</strong>
                <p>Manage employee profiles and details.</p>
              </div>
              <ChevronMark />
            </Link>
            <Link to="/payroll" className="setup-step">
              <span className="step-icon">
                <Wallet size={17} />
              </span>
              <div>
                <strong>Manage payroll</strong>
                <p>Generate salary records and review payment status.</p>
              </div>
              <ChevronMark />
            </Link>
          </Card>
          <div className="quiet-note">
            <CircleHelp size={17} />
            <p>
              Dashboard records load automatically. Metrics appear when
              the services respond.
            </p>
          </div>
        </aside>
      </div>
    </>
  );
}
function ChevronMark() {
  return (
    <span className="step-chevron" aria-hidden="true">
      ›
    </span>
  );
}
