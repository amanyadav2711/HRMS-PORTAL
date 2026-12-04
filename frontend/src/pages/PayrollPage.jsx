import { useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import toast from 'react-hot-toast';
import {
  Badge,
  Button,
  Card,
  ConfirmDialog,
  DataTable,
  Drawer,
  Modal,
  PageHeader,
  ErrorState,
  FormField,
  Input,
  Select,
  SearchInput,
  Pagination,
  StatCard,
} from '../components/common';
import { PayrollForm } from '../components/payroll/PayrollForm';
import { PayrollBreakdown } from '../components/payroll/PayrollBreakdown';
import { payrollApi } from '../api/payroll';
import { useRequest } from '../hooks/useRequest';
import { formatCurrency } from '../utils/format';
export default function PayrollPage() {
  const generating = useLocation().pathname.endsWith('/generate');
  const list = useRequest(payrollApi.list);
  const details = useRequest(payrollApi.get);
  const [month, setMonth] = useState('');
  const [status, setStatus] = useState('');
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const [editing, setEditing] = useState(null);
  const [editorBusy, setEditorBusy] = useState(false);
  const [pending, setPending] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const lock = useRef(false);
  const rows = (list.data || []).filter(
    (row) =>
      (!month || `${row.salaryYear}-${String(row.salaryMonth).padStart(2, '0')}` === month) &&
      (!status || row.status === status) &&
      String(row.employeeId).includes(query),
  );
  const current = Math.min(page, Math.max(1, Math.ceil(rows.length / 10)));
  const confirm = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await payrollApi[pending.action](pending.record.id);
      setPending(null);
      toast.success('Payroll record updated.');
      await list.run();
    } catch (failure) {
      setError(failure.message + ' Fetch the latest record before retrying.');
      setPending(null);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  const columns = [
    { key: 'id', label: 'Payroll', render: (id) => `#${id}` },
    { key: 'employeeId', label: 'Employee', render: (id) => `#${id}` },
    {
      key: 'salaryMonth',
      label: 'Period',
      render: (_, row) => `${row.salaryMonth}/${row.salaryYear}`,
    },
    { key: 'netSalary', label: 'Net salary', render: (value) => formatCurrency(value) },
    {
      key: 'status',
      label: 'Status',
      render: (status) => <Badge tone={status === 'PAID' ? 'success' : 'warning'}>{status}</Badge>,
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, row) => (
        <div className="page-actions">
          <Button
            variant="ghost"
            onClick={() => {
              setSelected(row.id);
              details.run(row.id);
            }}
          >
            Details #{row.id}
          </Button>
          {row.status === 'PENDING' && (
            <>
              <Button variant="ghost" onClick={() => setEditing(row)}>
                Edit #{row.id}
              </Button>
              <Button
                variant="secondary"
                onClick={() => setPending({ action: 'paid', record: row })}
              >
                Mark paid #{row.id}
              </Button>
              <Button variant="ghost" onClick={() => setPending({ action: 'remove', record: row })}>
                Delete #{row.id}
              </Button>
            </>
          )}
        </div>
      ),
    },
  ];
  return (
    <>
      <PageHeader
        eyebrow="FINANCE"
        title={generating ? 'Generate payroll' : 'Payroll'}
        description="Attendance-based salary calculations, finalized by your backend."
        action={
          <Link
            className="button button-secondary"
            to={generating ? '/payroll' : '/payroll/generate'}
          >
            {generating ? 'Back to payroll' : 'Generate payroll'}
          </Link>
        }
      />
      {generating ? (
        <PayrollForm />
      ) : (
        <>
          <Button onClick={() => list.run()} busy={list.loading}>
            Load payroll
          </Button>
          {list.error && <ErrorState message={list.error.message} onRetry={() => list.run()} />}
          {error && <ErrorState message={error} />}
          <div className="stats-grid">
            <StatCard
              label="Filtered payroll total"
              value={
                list.data
                  ? formatCurrency(rows.reduce((sum, row) => sum + Number(row.netSalary), 0))
                  : undefined
              }
              detail="Sum of net salaries in the selected filters"
            />
            <StatCard
              label="Paid salary"
              value={
                list.data
                  ? formatCurrency(
                      rows
                        .filter((row) => row.status === 'PAID')
                        .reduce((sum, row) => sum + Number(row.netSalary), 0),
                    )
                  : undefined
              }
              detail="Filtered PAID records"
            />
            <StatCard
              label="Pending salary"
              value={
                list.data
                  ? formatCurrency(
                      rows
                        .filter((row) => row.status === 'PENDING')
                        .reduce((sum, row) => sum + Number(row.netSalary), 0),
                    )
                  : undefined
              }
              detail="Filtered PENDING records"
            />
          </div>
          <Card>
            <div className="card-header">
              <h2>Payroll records</h2>
            </div>
            <div className="table-toolbar">
              <SearchInput
                label="Search employee ID"
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  setPage(1);
                }}
              />
              <div className="requirements-grid">
                <FormField id="payroll-month-filter" label="Salary month">
                  <Input
                    id="payroll-month-filter"
                    type="month"
                    value={month}
                    onChange={(e) => {
                      setMonth(e.target.value);
                      setPage(1);
                    }}
                  />
                </FormField>
                <FormField id="payroll-status-filter" label="Payment status">
                  <Select
                    id="payroll-status-filter"
                    value={status}
                    onChange={(e) => {
                      setStatus(e.target.value);
                      setPage(1);
                    }}
                  >
                    <option value="">All statuses</option>
                    <option>PENDING</option>
                    <option>PAID</option>
                  </Select>
                </FormField>
              </div>
            </div>
            <DataTable
              columns={columns}
              rows={rows.slice((current - 1) * 10, current * 10)}
              loading={list.loading}
              caption="Payroll records"
            />
            <Pagination page={current} pageSize={10} total={rows.length} onChange={setPage} />
          </Card>
          <Drawer
            open={selected !== null}
            onClose={() => setSelected(null)}
            title={`Payroll #${selected}`}
          >
            {details.loading ? (
              <p role="status">Loading payroll…</p>
            ) : (
              details.data?.id === selected && <PayrollBreakdown record={details.data} />
            )}
            {details.error && <ErrorState message={details.error.message} />}
          </Drawer>
          <Modal
            open={Boolean(editing)}
            onClose={() => {
              if (!editorBusy) setEditing(null);
            }}
            title="Edit pending payroll"
          >
            {editing && (
              <PayrollForm
                key={editing.id}
                initial={editing}
                onSaved={() => list.run()}
                onBusyChange={setEditorBusy}
              />
            )}
          </Modal>
          <ConfirmDialog
            open={Boolean(pending)}
            onClose={() => setPending(null)}
            onConfirm={confirm}
            busy={busy}
            title={pending?.action === 'paid' ? 'Mark payroll as paid' : 'Delete pending payroll'}
            description={
              pending?.action === 'paid'
                ? `Mark payroll #${pending.record.id} for employee #${pending.record.employeeId}, ${formatCurrency(pending.record.netSalary)}, as PAID? This records payment status; it does not transfer money. Paid records cannot be edited or deleted.`
                : `Permanently delete pending payroll #${pending?.record.id}?`
            }
            confirmLabel={pending?.action === 'paid' ? 'Confirm paid status' : 'Delete payroll'}
          />
        </>
      )}
    </>
  );
}
