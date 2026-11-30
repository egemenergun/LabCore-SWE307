import { config as loadEnv } from 'dotenv';
import { defineConfig } from 'vitest/config';

loadEnv({ path: new URL('../../.env', import.meta.url).pathname, quiet: true });

const testDatabaseUrl = process.env.TEST_DATABASE_URL ?? 'postgresql://labcore:labcore@localhost:5433/labcore_test';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    globalSetup: ['tests/globalSetup.ts'],
    fileParallelism: false,
    testTimeout: 20000,
    hookTimeout: 30000,
    env: {
      NODE_ENV: 'test',
      DATABASE_URL: testDatabaseUrl,
      TEST_DATABASE_URL: testDatabaseUrl,
      SESSION_SECRET: 'test-session-secret',
      CORS_ORIGIN: 'http://localhost:5173',
    },
  },
});
