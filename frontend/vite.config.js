import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';
import { gatewayOrigin } from './src/api/config.js';

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '');
  const target = gatewayOrigin(env.API_GATEWAY_TARGET || 'http://localhost:8080');
  return {
    plugins: [react(), tailwindcss()],
    server: {
      port: 5173,
      strictPort: true,
      // Preserve backend paths. All business calls go to the gateway, including
      // employee paths; never bypass it. Separate /v1/login is not routed.
      proxy: {
        '/v1': { target, changeOrigin: true },
        '/actuator/health': { target, changeOrigin: true },
      },
    },
    build: { sourcemap: false },
  };
});
