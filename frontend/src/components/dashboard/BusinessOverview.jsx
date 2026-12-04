import { lazy, Suspense, useState } from 'react';
const PayrollCharts = lazy(() => import('./PayrollCharts'));
import { Link } from 'react-router-dom';
import { Button, Card, StatCard, FormField, Input, ErrorState, DataTable } from '../common';
import { employeesApi } from '../../api/employees';
import { payrollApi } from '../../api/payroll';
import { useDashboardData } from '../../hooks/useDashboardData';
import { formatCurrency } from '../../utils/format';
export function BusinessOverview() {
  const people = useDashboardData(employeesApi.list);
  const payroll = useDashboardData(payrollApi.list);
  const [month, setMonth] = useState(
    () => `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
  );
  const rows = (payroll.data || []).filter(
    (row) => `${row.salaryYear}-${String(row.salaryMonth).padStart(2, '0')}` === month,
  );
  const sum = (records) =>
    formatCurrency(
      records.reduce((total, row) => total + Math.round(Number(row.netSalary) * 100), 0) / 100,
    );
  return (
    <Card className="form-card workforce-overview">
      <div className="card-header">
        <h2>People & payroll overview</h2>
        <Button
          busy={people.loading || payroll.loading}
          onClick={() => {
            people.run();
            payroll.run();
          }}
        >
          Refresh workforce overview
        </Button>
      </div>
      <div className="overview-toolbar">
        <div className="page-actions">
          <Link className="button button-secondary" to="/employees">
            Manage employees
          </Link>
          <Link className="button button-secondary" to="/attendance">
            Record attendance
          </Link>
          <Link className="button button-primary" to="/payroll/generate">
            Generate payroll
          </Link>
        </div>
        <FormField id="overview-month" label="Overview salary month">
          <Input
            id="overview-month"
            type="month"
            value={month}
            onChange={(e) => setMonth(e.target.value)}
          />
        </FormField>
      </div>
      {people.error && <ErrorState message={people.error.message} />}
      {payroll.error && <ErrorState message={payroll.error.message} />}
      <div className="stats-grid">
        <StatCard
          label="Total employees"
          value={people.data?.length}
          detail="Loaded employee directory"
        />
        <StatCard
          label="Monthly payroll expenditure"
          value={payroll.data ? sum(rows) : undefined}
          detail={`Net salary for ${month}`}
        />
        <StatCard
          label="Pending payroll count"
          value={payroll.data ? rows.filter((row) => row.status === 'PENDING').length : undefined}
          detail="Selected salary month"
        />
        <StatCard
          label="Paid payroll count"
          value={payroll.data ? rows.filter((row) => row.status === 'PAID').length : undefined}
          detail="Selected salary month"
        />
        <StatCard
          label="Pending salary amount"
          value={payroll.data ? sum(rows.filter((row) => row.status === 'PENDING')) : undefined}
          detail="Selected salary month"
        />
      </div>
      <p className="notice">
        Today attendance count is unavailable until the backend timezone is agreed. Failed refreshes
        leave the previous snapshot visible.
      </p>
      {payroll.data?.length > 0 && (
        <Suspense fallback={<p>Loading financial charts…</p>}>
          <PayrollCharts rows={payroll.data} />
        </Suspense>
      )}
      <h2>Recent payroll records</h2>
      <DataTable
        caption="Recent payroll"
        rows={[...(payroll.data || [])]
          .sort((a, b) => String(b.generatedAt).localeCompare(String(a.generatedAt)))
          .slice(0, 5)}
        columns={[
          { key: 'id', label: 'Payroll ID' },
          { key: 'employeeId', label: 'Employee ID' },
          { key: 'netSalary', label: 'Net salary', render: (value) => formatCurrency(value) },
          { key: 'status', label: 'Status' },
        ]}
      />
    </Card>
  );
}
