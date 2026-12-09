import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
export default defineConfig({
  plugins: [react()],
  build: { 
    rollupOptions: { input: { landing: 'index.html', app: 'app.html' } },
    esbuild: { drop: ['console'] } 
  },
  server: { host: '0.0.0.0', allowedHosts: true, watch: { ignored: ['**/release/**', '**/dist/**'] } },
  preview: { host: '0.0.0.0', allowedHosts: true },
  test: { environment: 'jsdom' }
});