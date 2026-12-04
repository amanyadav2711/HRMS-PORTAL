import { api } from './client';
import { ApiError } from './errors';
// Gateway route approved in Phase 2; deployment/restart is still required.
const root = '/v1/user';
const id = (value) => encodeURIComponent(value);
export const employeesApi = {
  list: (signal) =>
    api.get(`${root}/getEmp`, { signal }).then((r) => {
      if (!Array.isArray(r.data))
        throw new ApiError('Unexpected employee list response.', { code: 'INVALID_RESPONSE' });
      return r.data;
    }),
  get: (employeeId, signal) =>
    api.get(`${root}/findbyid/${id(employeeId)}`, { signal }).then((r) => r.data),
  create: (employee) => api.post(`${root}/addEmp`, employee).then((r) => r.data),
  register: (employee) => api.post(`${root}/register`, employee).then((r) => r.data),
  update: (employeeId, employee) =>
    api.put(`${root}/updateEmp/${id(employeeId)}`, employee).then((r) => r.data),
  remove: (employeeId) => api.delete(`${root}/deleteEmp/${id(employeeId)}`).then((r) => r.data),
};
