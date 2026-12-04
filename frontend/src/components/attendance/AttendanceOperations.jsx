import { useRef, useState } from 'react';
import toast from 'react-hot-toast';
import { Button, Card, FormField, Select, ErrorState, ConfirmDialog } from '../common';
import { attendanceApi } from '../../api/attendance';
import { AttendanceTable } from './AttendanceTable';
import { EmployeePicker } from '../employees/EmployeePicker';
import { useRequest } from '../../hooks/useRequest';

async function history(id, signal) {
  const [records, count] = await Promise.all([
    attendanceApi.forEmployee(id, signal),
    attendanceApi.count(id, signal),
  ]);
  return { id, records, count };
}
export function AttendanceOperations({ onChanged }) {
  const [id, setId] = useState('');
  const [operation, setOperation] = useState('checkIn');
  const [pending, setPending] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const lock = useRef(false);
  const lookup = useRequest(history);
  const submit = async () => {
    if (lock.current) return;
    lock.current = true;
    setBusy(true);
    setError(null);
    try {
      await attendanceApi[pending.operation](pending.id);
      toast.success(pending.operation === 'checkIn' ? 'Check-in recorded.' : 'Check-out recorded.');
      setPending(null);
      await lookup.run(pending.id);
      onChanged();
    } catch (failure) {
      setError(
        failure.message +
          ' Review employee history before submitting again; a timed-out write may have succeeded.',
      );
      setPending(null);
    } finally {
      lock.current = false;
      setBusy(false);
    }
  };
  return (
    <Card className="form-card">
      <h2>Employee attendance</h2>
      <p>
        Actions apply to the backend server’s current date. Select an employee or enter an existing
        ID.
      </p>
      <form
        onSubmit={(event) => {
          event.preventDefault();
          setPending({ id, operation });
        }}
      >
        <EmployeePicker
          id="attendance-employee"
          label="Attendance employee ID"
          value={id}
          onChange={setId}
          disabled={busy}
        />
        <FormField id="attendance-operation" label="Operation">
          <Select
            id="attendance-operation"
            value={operation}
            disabled={busy}
            onChange={(event) => setOperation(event.target.value)}
          >
            <option value="checkIn">Check in</option>
            <option value="checkOut">Check out</option>
          </Select>
        </FormField>
        <div className="page-actions">
          <Button type="submit" busy={busy}>
            Review attendance action
          </Button>
          <Button
            variant="secondary"
            disabled={!/^[1-9]\d*$/.test(id) || busy}
            busy={lookup.loading}
            onClick={() => lookup.run(id)}
          >
            View employee history
          </Button>
        </div>
      </form>
      {error && <ErrorState message={error} />}
      {lookup.error && <ErrorState message={lookup.error.message} />}
      {lookup.data && (
        <>
          <p className="notice">
            Employee #{lookup.data.id} · {lookup.data.count} total records. Missing records do not
            imply absence.{lookup.error ? ' Previous snapshot.' : ''}
          </p>
          <AttendanceTable rows={lookup.data.records} loading={lookup.loading} />
        </>
      )}
      <ConfirmDialog
        open={Boolean(pending)}
        onClose={() => setPending(null)}
        onConfirm={submit}
        busy={busy}
        title={pending?.operation === 'checkIn' ? 'Confirm check-in' : 'Confirm check-out'}
        description={`Record attendance for employee #${pending?.id} using the server’s current date and time?`}
        confirmLabel="Record attendance"
      />
    </Card>
  );
}
