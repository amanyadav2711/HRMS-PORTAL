import { Badge } from '../common';
import { formatCurrency } from '../../utils/format';
import { motion as Motion, useReducedMotion } from 'motion/react';
export function PayrollBreakdown({ record }) {
  const reduced = useReducedMotion();
  return (
    <div className="payroll-breakdown">
      <h2>
        Payroll #{record.id} · Employee #{record.employeeId}
      </h2>
      <p>
        {record.salaryMonth}/{record.salaryYear}{' '}
        <Badge tone={record.status === 'PAID' ? 'success' : 'warning'}>{record.status}</Badge>
      </p>
      <div className="salary-visual" aria-label="Backend salary composition">
        {[
          ['Gross salary', record.grossSalary, 'var(--primary)'],
          [
            'Absence + other deductions',
            Number(record.absenceDeduction) + Number(record.deductions),
            'var(--warning)',
          ],
          ['Net salary', record.netSalary, 'var(--success)'],
        ].map(([label, value, color]) => (
          <div key={label}>
            <span>{label}</span>
            <div className="salary-track">
              <Motion.div
                initial={{ scaleX: reduced ? 1 : 0 }}
                animate={{ scaleX: 1 }}
                transition={{ duration: 0.3 }}
                style={{
                  width: `${Math.max(0, Math.min(100, (Number(value) / Math.max(1, Number(record.grossSalary))) * 100))}%`,
                  background: color,
                  transformOrigin: 'left',
                }}
              />
            </div>
          </div>
        ))}
      </div>
      <dl>
        {[
          'basicSalary',
          'allowances',
          'grossSalary',
          'presentDays',
          'absentDays',
          'totalWorkingDays',
          'absenceDeduction',
          'deductions',
          'netSalary',
          'generatedAt',
          'updatedAt',
          'paidAt',
        ].map((key) => (
          <div key={key}>
            <dt>{key.replace(/([A-Z])/g, ' $1')}</dt>
            <dd>
              {record[key] == null
                ? '—'
                : /Salary|allowances|deductions|Deduction/.test(key)
                  ? formatCurrency(record[key])
                  : String(record[key]).replace('T', ' ')}
            </dd>
          </div>
        ))}
      </dl>
      <p className="notice">
        Amounts are the backend’s final calculation. Timestamp values use server-local time.
      </p>
    </div>
  );
}
