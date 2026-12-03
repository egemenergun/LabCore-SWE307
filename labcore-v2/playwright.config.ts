import { defineConfig } from '@playwright/test';

// Dedicated ports so the suite never collides with a dev server (or another project) on 3000/5173.
const API_PORT = process.env.E2E_API_PORT ?? '3100';
const WEB_PORT = process.env.E2E_WEB_PORT ?? '5180';
process.env.E2E_WEB_URL = `http://localhost:${WEB_PORT}`;

/**
 * LabCore E2E configuration. Tests run serially against the real stack (PostgreSQL in Docker,
 * Express API on :3100, Vite dev server on :5180 — override with E2E_API_PORT / E2E_WEB_PORT). The demo data is reset before the run.
 */
export default defineConfig({
  testDir: './e2e',
  testMatch: '**/*.spec.ts',
  globalSetup: './e2e/global-setup.ts',
  fullyParallel: false,
  workers: 1,
  retries: 0,
  timeout: 30_000,
  expect: { timeout: 7_000 },
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: `http://localhost:${WEB_PORT}`,
    viewport: { width: 1280, height: 800 },
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'npm run start -w @labcore/api',
      url: `http://localhost:${API_PORT}/api/health`,
      reuseExistingServer: false,
      timeout: 60_000,
      // NODE_ENV=test disables the login rate limiter (10 attempts / 15 min) that a full E2E run would exceed.
      env: { NODE_ENV: 'test', PORT: API_PORT, CORS_ORIGIN: `http://localhost:${WEB_PORT}` },
    },
    {
      command: `npm run dev -w @labcore/web -- --port ${WEB_PORT} --strictPort`,
      url: `http://localhost:${WEB_PORT}`,
      reuseExistingServer: false,
      env: { LABCORE_API_URL: `http://localhost:${API_PORT}` },
      timeout: 60_000,
    },
  ],
});
