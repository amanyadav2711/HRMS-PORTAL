import { DataTable, StatusBadge } from '../common';
import { formatDate, formatTime } from '../../utils/format';
const columns = [
  {
    key: 'employee',
    label: 'Employee',
    render: (employee) => (
      <div className="person-cell">
        <span className="avatar">{(employee?.name || '?').slice(0, 1).toUpperCase()}</span>
        <div>
          <strong>{employee?.name || 'Unnamed employee'}</strong>
          <small>Employee #{employee?.id ?? '—'}</small>
        </div>
      </div>
    ),
  },
  { key: 'attendancedate', label: 'Date', render: formatDate },
  { key: 'inTime', label: 'Check-in', render: formatTime },
  { key: 'outTime', label: 'Check-out', render: formatTime },
  {
    key: 'comment',
    label: 'Status',
    render: (value, row) => (
      <StatusBadge
        status={row.outTime ? 'Checked out' : row.inTime ? 'Checked in' : value || 'Unknown'}
      />
    ),
  },
];
export function AttendanceTable(props) {
  return (
    <DataTable
      {...props}
      caption="Attendance records; times use the backend server’s local time"
      columns={columns}
      rowKey="attendanceId"
    />
  );
}
