import { api } from './client';
import { attendanceRecords, attendanceSummary } from './contracts';
const root = '/v1/attendance';
const id = (value) => encodeURIComponent(value);
export const attendanceApi = {
  list: (signal) => api.get(`${root}/all`, { signal }).then((r) => attendanceRecords(r.data)),
  forEmployee: (employeeId, signal) =>
    api
      .get(`${root}/employee/${id(employeeId)}`, { signal })
      .then((r) => attendanceRecords(r.data)),
  count: (employeeId, signal) =>
    api.get(`${root}/count/${id(employeeId)}`, { signal }).then((r) => r.data),
  summary: (employeeId, month, year, signal) =>
    api
      .get(`${root}/summary/${id(employeeId)}`, { params: { month, year }, signal })
      .then((r) => attendanceSummary(r.data)),
  checkIn: (employeeId) => api.post(`${root}/checkin/${id(employeeId)}`).then((r) => r.data),
  checkOut: (employeeId) => api.put(`${root}/checkout/${id(employeeId)}`).then((r) => r.data),
};
