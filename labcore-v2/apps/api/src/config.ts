import { config as loadEnv } from 'dotenv';

// Real environment variables always win; the repo-level .env only fills the gaps in local development.
loadEnv({ path: new URL('../../../.env', import.meta.url).pathname, quiet: true });

const nodeEnv = process.env.NODE_ENV ?? 'development';
const isProduction = nodeEnv === 'production';
const DEV_SESSION_SECRET = 'dev-only-session-secret';

// Fail fast: production must never run with the well-known development secret.
if (isProduction && (!process.env.SESSION_SECRET || process.env.SESSION_SECRET === DEV_SESSION_SECRET)) {
  throw new Error('SESSION_SECRET must be set to a strong secret when NODE_ENV=production');
}

/** Typed, read-once application configuration (12-factor: everything comes from the environment). */
export const config = {
  nodeEnv,
  isProduction,
  isTest: nodeEnv === 'test',
  port: Number(process.env.PORT ?? 3000),
  databaseUrl: process.env.DATABASE_URL ?? 'postgresql://labcore:labcore@localhost:5433/labcore',
  sessionSecret: process.env.SESSION_SECRET ?? DEV_SESSION_SECRET,
  /** Secure cookies need HTTPS. Defaults to true in production; the local Docker demo runs on plain HTTP and sets COOKIE_SECURE=false. */
  cookieSecure: process.env.COOKIE_SECURE ? process.env.COOKIE_SECURE === 'true' : isProduction,
  corsOrigin: process.env.CORS_ORIGIN ?? 'http://localhost:5173',
} as const;
