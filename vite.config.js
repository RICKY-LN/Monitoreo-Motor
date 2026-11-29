import { defineConfig } from 'vite';
// El backend (Express) corre en :3000; el proxy evita problemas de CORS en desarrollo.
export default defineConfig({
  server: { port: 5173, proxy: { '/api': 'http://localhost:3000' } },
});
