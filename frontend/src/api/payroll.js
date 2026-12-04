import { api } from './client';
import { ApiError } from './errors';
const root = '/v1/payroll';
const id = (value) => encodeURIComponent(value);
const list = (response) => {
  if (!Array.isArray(response.data)) throw new ApiError('Unexpected payroll list response.');
  return response.data;
};
export const payrollApi = {
  list: (signal) => api.get(root, { signal }).then(list),
  get: (value, signal) => api.get(`${root}/${id(value)}`, { signal }).then((r) => r.data),
  employee: (value, signal) => api.get(`${root}/employee/${id(value)}`, { signal }).then(list),
  monthly: (month, year, signal) =>
    api.get(`${root}/monthly`, { params: { month, year }, signal }).then(list),
  status: (status, signal) => api.get(`${root}/status/${id(status)}`, { signal }).then(list),
  generate: (data) => api.post(root, data).then((r) => r.data),
  update: (value, data) => api.put(`${root}/${id(value)}`, data).then((r) => r.data),
  paid: (value) => api.patch(`${root}/${id(value)}/paid`).then((r) => r.data),
  remove: (value) => api.delete(`${root}/${id(value)}`).then((r) => r.data),
  attendance: (value, signal) =>
    api.get(`${root}/attendance/${id(value)}`, { signal }).then((r) => r.data),
};
