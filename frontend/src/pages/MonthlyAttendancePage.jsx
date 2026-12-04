import { useState } from 'react';
import { EmployeePicker } from '../components/employees/EmployeePicker';
import { CalendarDays } from 'lucide-react';
import {
  Button,
  Card,
  EmptyState,
  ErrorState,
  FormField,
  Input,
  PageHeader,
  StatCard,
} from '../components/common';
import { attendanceApi } from '../api/attendance';
import { useRequest } from '../hooks/useRequest';
export default function MonthlyAttendancePage() {
  const [employeeId, setEmployeeId] = useState('');
  const [month, setMonth] = useState(
    () => `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`,
  );
  const { data, error, loading, run } = useRequest(attendanceApi.summary);
  const submit = (event) => {
    event.preventDefault();
    const [year, monthNumber] = month.split('-').map(Number);
    run(employeeId, monthNumber, year);
  };
  return (
    <>
      <PageHeader
        eyebrow="WORKFORCE"
        title="Monthly attendance"
        description="A simple summary of an employee’s recorded present days."
      />
      <div className="monthly-grid">
        <Card className="form-card">
          <h2>Choose a period</h2>
          <p>Use an existing employee ID to view their summary.</p>
          <form onSubmit={submit}>
            <EmployeePicker
              id="employee-id"
              value={employeeId}
              onChange={setEmployeeId}
              disabled={loading}
            />
            <FormField id="summary-month" label="Month">
              <Input
                id="summary-month"
                type="month"
                min="2000-01"
                max="2100-12"
                required
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </FormField>
            <Button type="submit" busy={loading} className="full-width">
              View summary
            </Button>
          </form>
        </Card>
        <Card className="summary-card">
          {error && <ErrorState message={error.message} />}
          {data ? (
            <div aria-live="polite">
              <div className="card-header">
                <div>
                  <h2>Employee #{data.employeeId}</h2>
                  <p>
                    Summary for {String(data.month).padStart(2, '0')}/{data.year}
                    {error ? ' · Previous result' : ''}
                  </p>
                </div>
              </div>
              <StatCard
                label="Present days"
                value={data.presentDays}
                detail="Distinct present dates with a recorded check-in"
                icon={CalendarDays}
              />
              <p className="summary-note">
                This count does not represent working days, paid days, or payroll entitlement.
                Check-out is not required by the backend summary rule.
              </p>
            </div>
          ) : (
            <EmptyState
              icon={CalendarDays}
              title="A month, made clear"
              description="Choose an employee and month to load their attendance summary."
            />
          )}
        </Card>
      </div>
    </>
  );
}
