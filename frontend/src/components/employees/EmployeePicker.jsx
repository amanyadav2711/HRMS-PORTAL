import { Button, FormField, Input, Select, ErrorState } from '../common';
import { employeesApi } from '../../api/employees';
import { useRequest } from '../../hooks/useRequest';
export function EmployeePicker({
  value,
  onChange,
  disabled = false,
  id = 'employee-picker',
  label = 'Employee ID',
}) {
  const request = useRequest(employeesApi.list);
  return (
    <div>
      <FormField id={id} label={label}>
        <Input
          id={id}
          required
          type="number"
          min="1"
          max="9007199254740991"
          step="1"
          disabled={disabled}
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      </FormField>
      <Button
        variant="ghost"
        disabled={disabled}
        busy={request.loading}
        onClick={() => request.run()}
      >
        Load employee choices
      </Button>
      {request.error && <ErrorState message={request.error.message} />}
      {request.data && (
        <FormField id={`${id}-select`} label="Choose employee">
          <Select
            id={`${id}-select`}
            value={value}
            disabled={disabled}
            onChange={(e) => onChange(e.target.value)}
          >
            <option value="">Select employee</option>
            {request.data.map((employee) => (
              <option key={employee.id} value={employee.id}>
                {employee.name} · #{employee.id} · {employee.designation || 'No designation'}
              </option>
            ))}
          </Select>
        </FormField>
      )}
    </div>
  );
}
