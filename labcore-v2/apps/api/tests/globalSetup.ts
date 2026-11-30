import { runMigrations } from '../src/db/migrate.js';

/** Runs once before the whole suite: brings the dedicated test database up to the latest schema. */
export default async function setup(): Promise<void> {
  await runMigrations(process.env.TEST_DATABASE_URL);
}
