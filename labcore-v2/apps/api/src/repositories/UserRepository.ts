import type { Role } from '@labcore/shared';
import type { Queryable } from '../db/pool.js';
import type { UserRow } from './rows.js';

export interface NewUser {
  fullName: string;
  email: string;
  passwordHash: string;
  role: Role;
  studentNo?: string | null;
  isActive?: boolean;
}

/** Repository pattern: all SQL touching the `users` table. */
export class UserRepository {
  async findById(db: Queryable, id: number): Promise<UserRow | null> {
    const { rows } = await db.query<UserRow>('SELECT * FROM users WHERE id = $1', [id]);
    return rows[0] ?? null;
  }

  /** Locks the user row for the rest of the transaction (serialises per-student reservation checks). */
  async lockById(db: Queryable, id: number): Promise<void> {
    await db.query('SELECT id FROM users WHERE id = $1 FOR UPDATE', [id]);
  }

  async findByEmail(db: Queryable, email: string): Promise<UserRow | null> {
    const { rows } = await db.query<UserRow>('SELECT * FROM users WHERE email = $1', [email]);
    return rows[0] ?? null;
  }

  async list(db: Queryable, role?: Role): Promise<UserRow[]> {
    const { rows } = await db.query<UserRow>(
      'SELECT * FROM users WHERE ($1::user_role IS NULL OR role = $1::user_role) ORDER BY full_name, id',
      [role ?? null],
    );
    return rows;
  }

  async insert(db: Queryable, user: NewUser): Promise<UserRow> {
    const { rows } = await db.query<UserRow>(
      `INSERT INTO users (full_name, email, password_hash, role, student_no, is_active)
       VALUES ($1, $2, $3, $4, $5, $6) RETURNING *`,
      [user.fullName, user.email, user.passwordHash, user.role, user.studentNo ?? null, user.isActive ?? true],
    );
    return rows[0]!;
  }

  async update(db: Queryable, id: number, changes: { role?: Role; isActive?: boolean }): Promise<UserRow> {
    const { rows } = await db.query<UserRow>(
      `UPDATE users SET role = COALESCE($2::user_role, role), is_active = COALESCE($3::boolean, is_active)
       WHERE id = $1 RETURNING *`,
      [id, changes.role ?? null, changes.isActive ?? null],
    );
    return rows[0]!;
  }

  /** Active technician with the fewest open + in-progress tickets (ties: lowest id). Serialised by an advisory lock. */
  async findLeastLoadedTechnicianId(db: Queryable): Promise<number | null> {
    await db.query("SELECT pg_advisory_xact_lock(hashtext('labcore.ticket-assignment'))");
    const { rows } = await db.query<{ id: number }>(
      `SELECT u.id
         FROM users u
         LEFT JOIN fault_tickets t ON t.assigned_to = u.id AND t.status IN ('open', 'in_progress')
        WHERE u.role = 'technician' AND u.is_active
        GROUP BY u.id
        ORDER BY COUNT(t.id), u.id
        LIMIT 1`,
    );
    return rows[0]?.id ?? null;
  }
}
