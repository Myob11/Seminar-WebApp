import { defineConfig } from 'vite';

export default defineConfig({
  server: {
    host: '0.0.0.0',
    port: 3001,
    strictPort: true,
    allowedHosts: ['seminar.kbnet.si'],
    proxy: {
      '/api': {
        target: process.env.SEMINAR_API_TARGET || 'http://127.0.0.1:3000',
        changeOrigin: true
      }
    }
  }
});
