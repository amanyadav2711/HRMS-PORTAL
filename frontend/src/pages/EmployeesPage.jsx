import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import {
  Button,
  Card,
  DataTable,
  Drawer,
  Modal,
  ConfirmDialog,
  Dropdown,
  Input,
  Select,
  FormField,
  SearchInput,
  Pagination,
  PageHeader,
  ErrorState,
  EmptyState,
} from '../components/common';
import { employeesApi } from '../api/employees';
import { attendanceApi } from '../api/attendance';
import { payrollApi } from '../api/payroll';
import { formatCurrency } from '../utils/format';
import { AttendanceTable } from '../components/attendance/AttendanceTable';
import { useRequest } from '../hooks/useRequest';

const blank = { name: '', email: '', designation: '', stack: '', password: '' };
const employeeAttendance = (id, signal) =>
  attendanceApi.forEmployee(id, signal).then((records) => ({ id, records }));
const employeePayroll = (id, signal) =>
  payrollApi.employee(id, signal).then((records) => ({ id, records }));
export default function EmployeesPage() {
  const list = useRequest(employeesApi.list);
  const details = useRequest(employeesApi.get);
  const history = useRequest(employeeAttendance);
  const payrollHistory = useRequest(employeePayroll);
  const [query, setQuery] = useState('');
  const [sort, setSort] = useState('name');
  const [designation, setDesignation] = useState('');
  const [page, setPage] = useState(1);
  const [editor, setEditor] = useState(null);
  const [form, setForm] = useState(blank);
  const [selected, setSelected] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const lock = useRef(false);
  const rows = (list.data || [])
    .filter(
      (row) =>
        (!designation || row.designation === designation) &&
        `${row.name} ${row.email} ${row.id} ${row.stack}`
          .toLowerCase()
          .includes(query.toLowerCase()),
    )
    .sort((a, b) =>
      sort === 'id' ? a.id - b.id : String(a[sort] || '').localeCompare(String(b[sort] || '')),
    );
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / 10)));
  const edit = (mode, row = blank) => {
    setForm({ ...blank, ...row, password: '' });
    setError(null);
    setEditor({ mode, id: row.id });
  };
  const mutate = async (action) => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await action();
      toast.success('Employee changes saved.');
      setEditor(null);
      setDeleting(null);
      setForm(blank);
      await list.run();
    } catch (failure) {
      setError(failure.message + ' Refresh records before retrying an uncertain request.');
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const save = (event) => {
    event.preventDefault();
    if (
      !form.name.trim() ||
      !form.email.trim() ||
      (editor.mode !== 'edit' && !form.password.trim())
    ) {
      setError('Name, email and a new employee password must not be blank.');
      return;
    }
    const payload = {
      name: form.name,
      email: form.email.trim(),
      designation: form.designation,
      stack: form.stack,
    };
    if (form.password.trim()) payload.password = form.password;
    mutate(() =>
      editor.mode === 'edit'
        ? employeesApi.update(editor.id, payload)
        : employeesApi[editor.mode === 'register' ? 'register' : 'create'](payload),
    );
  };
  const columns = [
    {
      key: 'name',
      label: 'Employee',
      render: (name, row) => (
        <div className="person-cell">
          <span className="avatar">{name?.slice(0, 1).toUpperCase()}</span>
          <div>
            <strong>{name}</strong>
            <small>#{row.id}</small>
          </div>
        </div>
      ),
    },
    { key: 'email', label: 'Email' },
    { key: 'designation', label: 'Designation' },
    { key: 'stack', label: 'Stack' },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <Dropdown
          label={`Actions for ${row.name}`}
          items={[
            {
              label: 'View details',
              onClick: () => {
                setSelected(row.id);
                details.run(row.id);
                history.run(row.id);
                payrollHistory.run(row.id);
              },
            },
            { label: 'Edit employee', onClick: () => edit('edit', row) },
            {
              label: 'Delete employee',
              onClick: () => {
                setError(null);
                setDeleting(row);
              },
            },
          ]}
        />
      ),
    },
  ];
  return (
    <>
      <PageHeader
        eyebrow="WORKFORCE"
        title="Employees"
        description="Manage your people through the API gateway."
        action={
          <div className="page-actions">
            <Button variant="secondary" busy={list.loading} onClick={() => list.run()}>
              Load employees
            </Button>
            <Button onClick={() => edit('create')}>Add employee</Button>
            <Button variant="secondary" onClick={() => edit('register')}>
              Register employee
            </Button>
          </div>
        }
      />
      {list.error && <ErrorState message={list.error.message} onRetry={() => list.run()} />}
      {error && !editor && <ErrorState message={error} />}
      <Card>
        <div className="card-header">
          <h2>People directory</h2>
          <span>{list.data ? `${list.data.length} loaded employees` : 'Not loaded'}</span>
        </div>
        <div className="table-toolbar">
          <SearchInput
            label="Search employees"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
          />
          <div className="requirements-grid">
            <FormField id="employee-sort" label="Sort employees">
              <Select id="employee-sort" value={sort} onChange={(e) => setSort(e.target.value)}>
                <option value="name">Name</option>
                <option value="id">Employee ID</option>
                <option value="email">Email</option>
              </Select>
            </FormField>
            <FormField id="designation-filter" label="Designation filter">
              <Select
                id="designation-filter"
                value={designation}
                onChange={(e) => {
                  setDesignation(e.target.value);
                  setPage(1);
                }}
              >
                <option value="">All designations</option>
                {[...new Set((list.data || []).map((row) => row.designation).filter(Boolean))].map(
                  (value) => (
                    <option key={value}>{value}</option>
                  ),
                )}
              </Select>
            </FormField>
          </div>
        </div>
        <DataTable
          columns={columns}
          rows={rows.slice((current - 1) * 10, current * 10)}
          loading={list.loading}
          caption="Employee directory"
          empty={
            <EmptyState
              title={list.data ? 'No matching employees' : 'Load your people directory'}
              description="No sample employee data is displayed."
            />
          }
        />
        <Pagination page={current} pageSize={10} total={rows.length} onChange={setPage} />
      </Card>
      <Modal
        open={Boolean(editor)}
        onClose={() => {
          if (!busy) {
            setEditor(null);
            setForm(blank);
          }
        }}
        title={
          editor?.mode === 'edit'
            ? 'Edit employee'
            : editor?.mode === 'register'
              ? 'Register employee'
              : 'Add employee'
        }
      >
        <form onSubmit={save} className="employee-form">
          {['name', 'email', 'designation', 'stack', 'password'].map((field) => (
            <FormField
              key={field}
              id={`employee-${field}`}
              label={
                field === 'password' && editor?.mode === 'edit'
                  ? 'New password (leave blank to keep current)'
                  : field.charAt(0).toUpperCase() + field.slice(1)
              }
            >
              <Input
                id={`employee-${field}`}
                type={field === 'password' ? 'password' : 'text'}
                autoComplete={field === 'password' ? 'new-password' : 'off'}
                required={
                  ['name', 'email'].includes(field) ||
                  (field === 'password' && editor?.mode !== 'edit')
                }
                value={form[field] || ''}
                disabled={busy}
                onChange={(e) => setForm((previous) => ({ ...previous, [field]: e.target.value }))}
              />
            </FormField>
          ))}
          {error && <ErrorState message={error} />}
          <Button type="submit" busy={busy}>
            Save employee
          </Button>
        </form>
      </Modal>
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={() => mutate(() => employeesApi.remove(deleting.id))}
        busy={busy}
        title="Delete employee"
        description={`Delete ${deleting?.name} (#${deleting?.id})? This permanently deletes the employee. Existing attendance may prevent deletion.`}
        confirmLabel="Delete employee"
      />
      <Drawer
        open={selected !== null}
        onClose={() => setSelected(null)}
        title={`Employee #${selected}`}
      >
        {details.error && <ErrorState message={details.error.message} />}
        {details.loading ? (
          <p role="status">Loading employee…</p>
        ) : (
          details.data?.id === selected && (
            <dl>
              {['name', 'email', 'designation', 'stack'].map((field) => (
                <div key={field}>
                  <dt>{field}</dt>
                  <dd>{details.data[field] || '—'}</dd>
                </div>
              ))}
            </dl>
          )
        )}
        <h3>Attendance history</h3>
        {history.error && <ErrorState message={history.error.message} />}
        <AttendanceTable
          rows={history.data?.id === selected ? history.data.records : []}
          loading={history.loading}
        />
        <h3>Payroll history</h3>
        {payrollHistory.error && <ErrorState message={payrollHistory.error.message} />}
        <DataTable
          caption="Employee payroll history"
          loading={payrollHistory.loading}
          rows={payrollHistory.data?.id === selected ? payrollHistory.data.records : []}
          columns={[
            { key: 'id', label: 'Payroll ID' },
            {
              key: 'salaryMonth',
              label: 'Period',
              render: (_, row) => `${row.salaryMonth}/${row.salaryYear}`,
            },
            { key: 'netSalary', label: 'Net salary', render: (value) => formatCurrency(value) },
            { key: 'status', label: 'Status' },
          ]}
        />
        <p className="notice">
          Department is not a backend employee field. History values are the last successfully
          loaded snapshot.
        </p>
      </Drawer>
    </>
  );
}
