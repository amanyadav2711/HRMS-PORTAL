import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, CartesianGrid } from 'recharts';
export default function AttendanceChart({ records }) {
  const grouped = records.reduce((days, record) => {
    if (record.inTime && record.attendancedate)
      days[record.attendancedate] = (days[record.attendancedate] || 0) + 1;
    return days;
  }, {});
  const data = Object.entries(grouped)
    .sort(([a], [b]) => a.localeCompare(b))
    .slice(-7)
    .map(([date, count]) => ({ date: date.slice(5), count }));
  if (!data.length) return <p className="chart-no-data">No check-ins in the loaded records.</p>;
  return (
    <div
      className="attendance-chart"
      role="img"
      aria-label={`Check-ins on the last ${data.length} recorded dates: ${data.map((day) => `${day.date}: ${day.count}`).join(', ')}`}
    >
      <ResponsiveContainer width="100%" height="100%">
        <BarChart
          data={data}
          margin={{ top: 16, right: 8, left: -24, bottom: 0 }}
          accessibilityLayer
        >
          <CartesianGrid vertical={false} stroke="var(--border)" strokeDasharray="3 3" />
          <XAxis
            dataKey="date"
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
          />
          <YAxis
            allowDecimals={false}
            axisLine={false}
            tickLine={false}
            tick={{ fill: 'var(--text-muted)', fontSize: 12 }}
          />
          <Tooltip
            cursor={{ fill: 'var(--surface-muted)' }}
            contentStyle={{
              background: 'var(--surface)',
              color: 'var(--text)',
              border: '1px solid var(--border)',
              borderRadius: 8,
            }}
          />
          <Bar
            dataKey="count"
            name="Check-ins"
            fill="var(--primary)"
            radius={[4, 4, 0, 0]}
            maxBarSize={36}
            isAnimationActive={false}
          />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
