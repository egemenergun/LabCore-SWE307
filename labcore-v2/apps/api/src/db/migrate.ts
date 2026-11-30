import { readdir, readFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import pg from 'pg';
import { config } from '../config.js';
import { withTransaction } from './pool.js';

const MIGRATIONS_DIR = fileURLToPath(new URL('../../db/migrations/', import.meta.url));

/** Applies every `db/migrations/*.sql` file exactly once, in filename order, each inside its own transaction. */
export async function runMigrations(databaseUrl: string = config.databaseUrl): Promise<string[]> {
  const migrationPool = new pg.Pool({ connectionString: databaseUrl });
  const applied: string[] = [];
  try {
    await migrationPool.query(
      'CREATE TABLE IF NOT EXISTS schema_migrations (filename text PRIMARY KEY, applied_at timestamptz NOT NULL DEFAULT now())',
    );
    const done = new Set(
      (await migrationPool.query<{ filename: string }>('SELECT filename FROM schema_migrations')).rows.map((r) => r.filename),
    );
    const files = (await readdir(MIGRATIONS_DIR)).filter((f) => f.endsWith('.sql')).sort();
    for (const file of files) {
      if (done.has(file)) continue;
      const sql = await readFile(resolve(MIGRATIONS_DIR, file), 'utf8');
      await withTransaction(async (tx) => {
        await tx.query(sql);
        await tx.query('INSERT INTO schema_migrations (filename) VALUES ($1)', [file]);
      }, migrationPool);
      applied.push(file);
    }
  } finally {
    await migrationPool.end();
  }
  return applied;
}

function isMainModule(): boolean {
  return process.argv[1] !== undefined && resolve(process.argv[1]) === fileURLToPath(import.meta.url);
}

if (isMainModule()) {
  const flagIndex = process.argv.indexOf('--database-url');
  const url = flagIndex >= 0 ? process.argv[flagIndex + 1] : undefined;
  runMigrations(url)
    .then((applied) => console.log(applied.length ? `Applied: ${applied.join(', ')}` : 'Database is up to date'))
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
