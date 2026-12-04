import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { formatCurrency } from '../../utils/format';
export default function PayrollCharts({ rows }) {
  const periods = {};
  for (const row of rows) {
    const key = `${row.salaryYear}-${String(row.salaryMonth).padStart(2, '0')}`;
    periods[key] = (periods[key] || 0) + Number(row.netSalary);
  }
  const trend = Object.entries(periods)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([period, amount]) => ({ period, amount }));
  const distribution = ['PENDING', 'PAID'].map((name) => ({
    name,
    value: rows.filter((row) => row.status === name).length,
  }));
  return (
    <div className="financial-charts">
      <section>
        <h3>Payroll by salary month</h3>
        <p className="sr-only">
          {trend.map((item) => `${item.period}: ${formatCurrency(item.amount)}`).join('; ')}
        </p>
        <ResponsiveContainer width="100%" height={220}>
          <BarChart data={trend} accessibilityLayer>
            <XAxis dataKey="period" tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <YAxis tick={{ fill: 'var(--text-muted)', fontSize: 12 }} />
            <Tooltip
              formatter={(value) => formatCurrency(value)}
              contentStyle={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            />
            <Bar dataKey="amount" fill="var(--primary)" isAnimationActive={false} />
          </BarChart>
        </ResponsiveContainer>
      </section>
      <section>
        <h3>Payment status distribution</h3>
        <p>{distribution.map((item) => `${item.name}: ${item.value}`).join(' · ')}</p>
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={distribution}
              dataKey="value"
              nameKey="name"
              innerRadius={50}
              outerRadius={75}
              isAnimationActive={false}
            >
              {distribution.map((item, index) => (
                <Cell key={item.name} fill={index ? 'var(--success)' : 'var(--primary)'} />
              ))}
            </Pie>
            <Tooltip
              contentStyle={{
                background: 'var(--surface)',
                borderColor: 'var(--border)',
                color: 'var(--text)',
              }}
            />
          </PieChart>
        </ResponsiveContainer>
      </section>
    </div>
  );
}
