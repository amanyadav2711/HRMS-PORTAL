import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Card, FormField, Input, ErrorState } from '../common';
import { EmployeePicker } from '../employees/EmployeePicker';
import { PayrollBreakdown } from './PayrollBreakdown';
import { payrollApi } from '../../api/payroll';
import { attendanceApi } from '../../api/attendance';
import { useRequest } from '../../hooks/useRequest';
export function PayrollForm({ initial, onSaved, onBusyChange }) {
  const [form, setForm] = useState(() => ({
    employeeId: '',
    salaryMonth: new Date().getMonth() + 1,
    salaryYear: new Date().getFullYear(),
    basicSalary: '',
    totalWorkingDays: '',
    allowances: '0',
    deductions: '0',
    ...initial,
  }));
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const summary = useRequest(attendanceApi.summary);
  const update = (key, value) => setForm((previous) => ({ ...previous, [key]: value }));
  const submit = async (event) => {
    event.preventDefault();
    if (lock.current) return;
    const days = new Date(Number(form.salaryYear), Number(form.salaryMonth), 0).getDate();
    if (Number(form.totalWorkingDays) > days) {
      setError({ message: 'Working days cannot exceed days in the month.' });
      return;
    }
    const payload = Object.fromEntries(
      [
        'employeeId',
        'salaryMonth',
        'salaryYear',
        'basicSalary',
        'totalWorkingDays',
        'allowances',
        'deductions',
      ].map((key) => [key, Number(form[key])]),
    );
    lock.current = true;
    setBusy(true);
    onBusyChange?.(true);
    setError(null);
    try {
      const saved = initial
        ? await payrollApi.update(initial.id, payload)
        : await payrollApi.generate(payload);
      setResult(saved);
      toast.success('Payroll saved using backend attendance.');
      onSaved?.(saved);
    } catch (failure) {
      setError(failure);
    } finally {
      lock.current = false;
      setBusy(false);
      onBusyChange?.(false);
    }
  };
  const currentSummary =
    summary.data &&
    summary.data.employeeId === Number(form.employeeId) &&
    summary.data.month === Number(form.salaryMonth) &&
    summary.data.year === Number(form.salaryYear);
  return (
    <div className="monthly-grid">
      <Card className="form-card">
        <form onSubmit={submit}>
          <h2>Employee information</h2>
          <EmployeePicker
            id="payroll-employee"
            value={form.employeeId}
            onChange={(value) => update('employeeId', value)}
            disabled={busy}
          />
          <h2>Salary period</h2>
          {[
            ['salaryMonth', 'Month', 1, 12, '1'],
            ['salaryYear', 'Year', 2000, 2100, '1'],
            ['totalWorkingDays', 'Total working days', 1, 31, '1'],
            ['basicSalary', 'Basic salary (INR)', 0.01, 99999999999.99, '0.01'],
            ['allowances', 'Allowances (INR)', 0, 99999999999.99, '0.01'],
            ['deductions', 'Other deductions (INR)', 0, 99999999999.99, '0.01'],
          ].map(([key, label, min, max, step]) => (
            <FormField id={`payroll-${key}`} key={key} label={label} error={error?.fields?.[key]}>
              <Input
                id={`payroll-${key}`}
                type="number"
                min={min}
                max={max}
                step={step}
                required
                disabled={busy}
                value={form[key]}
                onChange={(e) => update(key, e.target.value)}
                aria-invalid={Boolean(error?.fields?.[key])}
                aria-describedby={error?.fields?.[key] ? `payroll-${key}-error` : undefined}
              />
            </FormField>
          ))}
          {error && (
            <ErrorState
              message={`${error.message} Refresh payroll records before retrying an uncertain write.`}
            />
          )}
          <Button
            type="submit"
            busy={busy}
            disabled={Boolean(result) || initial?.status === 'PAID'}
          >
            {initial ? 'Save recalculated payroll' : 'Generate payroll'}
          </Button>
          {result && !initial && (
            <Button
              variant="secondary"
              onClick={() => {
                setResult(null);
                setForm((previous) => ({ ...previous, employeeId: '' }));
              }}
            >
              Prepare another payroll
            </Button>
          )}
        </form>
      </Card>
      <Card className="form-card">
        <h2>Attendance summary</h2>
        <p>
          The backend fetches attendance again when saving. This preview is not a salary estimate.
        </p>
        <Button
          variant="secondary"
          busy={summary.loading}
          disabled={!form.employeeId || busy}
          onClick={() => summary.run(form.employeeId, form.salaryMonth, form.salaryYear)}
        >
          Fetch attendance summary
        </Button>
        {summary.error && <ErrorState message={summary.error.message} />}
        {currentSummary && !summary.error ? (
          <p role="status">
            {summary.data.presentDays} present days · {summary.data.month}/{summary.data.year}
          </p>
        ) : (
          <p>No current attendance summary loaded.</p>
        )}
        {result ? (
          <div role="status">
            <h2>Payroll saved</h2>
            <PayrollBreakdown record={result} />
          </div>
        ) : (
          <p className="notice">
            Final gross salary, absence deduction, absent days and net salary appear only after a
            successful backend response. No manual present-day input is accepted.
          </p>
        )}
      </Card>
    </div>
  );
}
