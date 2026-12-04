import { api } from './client';
import { gatewayHealth } from './contracts';
export const servicesApi = {
  gatewayHealth: (signal) =>
    api.get('/actuator/health', { signal }).then((r) => gatewayHealth(r.data)),
};
