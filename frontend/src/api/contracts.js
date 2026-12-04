import { ApiError } from './errors.js';

function invalidResponse() {
  return new ApiError(
    'The service returned an unexpected response. Please try again or check the gateway configuration.',
    { code: 'INVALID_RESPONSE' },
  );
}
export function attendanceRecords(data) {
  if (
    !Array.isArray(data) ||
    data.some(
      (row) =>
        !row || typeof row.attendanceId !== 'number' || typeof row.attendancedate !== 'string',
    )
  )
    throw invalidResponse();
  return data;
}
export function attendanceSummary(data) {
  if (
    !data ||
    !['employeeId', 'month', 'year', 'presentDays'].every((key) => Number.isInteger(data[key])) ||
    data.presentDays < 0
  )
    throw invalidResponse();
  return data;
}
export function gatewayHealth(data) {
  if (!data || typeof data.status !== 'string') throw invalidResponse();
  return data;
}
