import { defineConfig } from '@playwright/test';

/**
 * LabCore E2E configuration. Tests run serially against the real stack (PostgreSQL in Docker,
 * Express API on :3000, Vite dev server on :5173). The demo data is reset before the run.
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
    baseURL: 'http://localhost:5173',
    viewport: { width: 1280, height: 800 },
    trace: 'on-first-retry',
  },
  webServer: [
    {
      command: 'npm run start -w @labcore/api',
      url: 'http://localhost:3000/api/health',
      reuseExistingServer: true,
      timeout: 60_000,
      // NODE_ENV=test disables the login rate limiter (10 attempts / 15 min) that a full E2E run would exceed.
      env: { NODE_ENV: 'test' },
    },
    {
      command: 'npm run dev -w @labcore/web -- --port 5173 --strictPort',
      url: 'http://localhost:5173',
      reuseExistingServer: true,
      timeout: 60_000,
    },
  ],
});
