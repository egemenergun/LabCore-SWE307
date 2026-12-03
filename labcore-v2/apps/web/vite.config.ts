import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { chunkSizeWarningLimit: 700 },
  server: {
    port: 5173,
    // LABCORE_API_URL lets the E2E suite run the API on another port (e.g. when 3000 is taken).
    proxy: { '/api': { target: process.env.LABCORE_API_URL ?? 'http://localhost:3000', changeOrigin: true } },
  },
});
