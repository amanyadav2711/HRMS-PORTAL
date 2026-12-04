import { api } from './client';
// Credential verification only, currently not routed by the gateway.
// Do not persist passwords or treat these responses as authorization.
export const credentialsApi = {
  verify: (credentials) => api.post('/v1/user/login', credentials).then((r) => r.data),
  employee: (credentials) => api.post('/v1/login', credentials).then((r) => r.data),
};
