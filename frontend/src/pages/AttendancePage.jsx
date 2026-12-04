import { useMemo, useState } from 'react';
import { CalendarCheck2, RefreshCw } from 'lucide-react';
import {
  Badge,
  Button,
  Card,
  EmptyState,
  ErrorState,
  PageHeader,
  Pagination,
  SearchInput,
} from '../components/common';
import { AttendanceTable } from '../components/attendance/AttendanceTable';
import { attendanceApi } from '../api/attendance';
import { useRequest } from '../hooks/useRequest';
import { AttendanceOperations } from '../components/attendance/AttendanceOperations';
import { Input, FormField, Select } from '../components/common';

export default function AttendancePage() {
  const { data, error, loading, run, updatedAt } = useRequest(attendanceApi.list);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [date, setDate] = useState('');
  const [month, setMonth] = useState('');
  const [status, setStatus] = useState('all');
  const rows = useMemo(
    () =>
      (Array.isArray(data) ? data : [])
        .filter(
          (row) =>
            (!date || row.attendancedate === date) &&
            (!month || row.attendancedate.startsWith(month)) &&
            (status === 'all' ||
              (status === 'complete' ? Boolean(row.outTime) : Boolean(row.inTime && !row.outTime))),
        )
        .filter((row) =>
          `${row.employee?.name || ''} ${row.employee?.id || ''} ${row.attendancedate || ''}`
            .toLowerCase()
            .includes(query.toLowerCase()),
        )
        .sort((a, b) =>
          (b.inTime || b.attendancedate || '').localeCompare(a.inTime || a.attendancedate || ''),
        ),
    [data, query, date, month, status],
  );
  const currentPage = Math.min(page, Math.max(1, Math.ceil(rows.length / 10)));
  return (
    <>
      <PageHeader
        eyebrow="WORKFORCE"
        title="Attendance"
        description="Keep every check-in and workday in view."
        action={
          <Button onClick={() => run()} busy={loading}>
            <RefreshCw size={16} />
            {data ? 'Refresh records' : 'Load attendance'}
          </Button>
        }
      />
      <div className="notice">
        <CalendarCheck2 size={18} />
        <p>
          Check-in and check-out use the server’s current date. Times reflect the backend server’s
          local time.
        </p>
      </div>
      <AttendanceOperations onChanged={() => run()} />
      <Card>
        <div className="card-header">
          <div>
            <h2>Attendance records</h2>
            <p>
              {updatedAt
                ? `Last loaded ${updatedAt.toLocaleTimeString()}`
                : 'Load records from the API gateway to get started.'}
            </p>
          </div>
          <Badge>{data ? `${rows.length} records` : 'Not loaded'}</Badge>
        </div>
        <div className="table-toolbar">
          <div className="requirements-grid">
            <FormField id="attendance-date" label="Date filter">
              <Input
                id="attendance-date"
                type="date"
                value={date}
                onChange={(e) => {
                  setDate(e.target.value);
                  setPage(1);
                }}
              />
            </FormField>
            <FormField id="attendance-month" label="Month filter">
              <Input
                id="attendance-month"
                type="month"
                value={month}
                onChange={(e) => {
                  setMonth(e.target.value);
                  setPage(1);
                }}
              />
            </FormField>
            <FormField id="attendance-status" label="Attendance status">
              <Select
                id="attendance-status"
                value={status}
                onChange={(e) => {
                  setStatus(e.target.value);
                  setPage(1);
                }}
              >
                <option value="all">All records</option>
                <option value="complete">Completed</option>
                <option value="open">Incomplete check-ins</option>
              </Select>
            </FormField>
          </div>
          <SearchInput
            label="Search by employee, ID, or date"
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(1);
            }}
          />
        </div>
        {error && <ErrorState message={error.message} onRetry={() => run()} busy={loading} />}
        <AttendanceTable
          rows={rows.slice((currentPage - 1) * 10, currentPage * 10)}
          loading={loading}
          empty={
            <EmptyState
              icon={CalendarCheck2}
              title={
                query
                  ? 'No matching records'
                  : data
                    ? 'No attendance records yet'
                    : 'Your attendance, in one place'
              }
              description={
                query
                  ? 'Try a different employee name, ID, or date.'
                  : data
                    ? 'The service returned an empty list. Refresh after the next check-in.'
                    : 'Choose Load attendance to retrieve real records. No data is loaded automatically.'
              }
            />
          }
        />
        {data && (
          <Pagination page={currentPage} pageSize={10} total={rows.length} onChange={setPage} />
        )}
      </Card>
    </>
  );
}
