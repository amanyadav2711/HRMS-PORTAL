import axios from 'axios';
import { gatewayOrigin } from './config';
import { normalizeApiError } from './errors';

export const api = axios.create({
  baseURL: gatewayOrigin(import.meta.env.VITE_API_GATEWAY_ORIGIN),
  timeout: 10000,
  headers: { Accept: 'application/json' },
});

// No token interceptor: neither backend credential endpoint creates a session.
api.interceptors.response.use(
  (response) => response,
  (error) => Promise.reject(normalizeApiError(error)),
);
