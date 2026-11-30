import connectPgSimple from 'connect-pg-simple';
import session from 'express-session';
import { config } from './config.js';
import { pool } from './db/pool.js';

export const SESSION_COOKIE_NAME = 'labcore.sid';
const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;

/** express-session middleware backed by the `user_sessions` table (created by the migration, not by the library). */
export function createSessionMiddleware() {
  const PgStore = connectPgSimple(session);
  return session({
    name: SESSION_COOKIE_NAME,
    secret: config.sessionSecret,
    resave: false,
    saveUninitialized: false,
    store: new PgStore({
      pool,
      tableName: 'user_sessions',
      createTableIfMissing: false,
      pruneSessionInterval: config.isTest ? false : 15 * 60,
    }),
    cookie: { httpOnly: true, sameSite: 'lax', secure: config.isProduction, maxAge: EIGHT_HOURS_MS },
  });
}
