import { config as loadEnv } from 'dotenv';

// Real environment variables always win; the repo-level .env only fills the gaps in local development.
loadEnv({ path: new URL('../../../.env', import.meta.url).pathname, quiet: true });

const nodeEnv = process.env.NODE_ENV ?? 'development';

/** Typed, read-once application configuration (12-factor: everything comes from the environment). */
export const config = {
  nodeEnv,
  isProduction: nodeEnv === 'production',
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgresql://labcore:labcore@localhost:5433/labcore',
  sessionSecret: process.env.SESSION_SECRET ?? 'dev-only-session-secret',
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
} as const;
