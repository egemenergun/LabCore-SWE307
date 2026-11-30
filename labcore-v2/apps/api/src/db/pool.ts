import pg from 'pg';
import { config } from '../config.js';

// COUNT(*) and BIGSERIAL come back as int8 (string by default); our ids and counts fit in a JS number.
pg.types.setTypeParser(20, (value) => Number(value));

/** Anything that can run a query: the shared pool or a client inside a transaction. */
export type Queryable = Pick<pg.PoolClient, 'query'>;

export const pool = new pg.Pool({ connectionString: config.databaseUrl });

/**
 * Unit of Work: runs `work` on one dedicated client between BEGIN and COMMIT.
 * Any thrown error triggers ROLLBACK so no partial state is ever persisted.
 */
export async function withTransaction<T>(work: (tx: pg.PoolClient) => Promise<T>, source: pg.Pool = pool): Promise<T> {
  const client = await source.connect();
  try {
    await client.query('BEGIN');
    const result = await work(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}
