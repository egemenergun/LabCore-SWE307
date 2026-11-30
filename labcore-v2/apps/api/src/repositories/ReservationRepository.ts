import type { ReservationQuery, ReservationStatus } from '@labcore/shared';
import type { Queryable } from '../db/pool.js';
import { Filters } from './Filters.js';
import type { ReservationDetailRow, ReservationRow } from './rows.js';

export interface NewReservation {
  userId: number;
  equipmentId: number;
  purpose: string;
  dueAt: Date;
  status?: ReservationStatus;
  decidedBy?: number | null;
  decidedAt?: Date | null;
  decisionNote?: string | null;
  checkedOutAt?: Date | null;
  returnedAt?: Date | null;
  receivedBy?: number | null;
  createdAt?: Date;
}

export interface ReservationFilter extends ReservationQuery {
  /** Restrict to one borrower (used for students). */
  userId?: number;
}

const DETAIL_SELECT = `
  SELECT r.*, u.full_name AS user_full_name, u.email AS user_email, u.student_no AS user_student_no,
         e.asset_code, e.name AS equipment_name, e.lab_location, d.full_name AS decided_by_name
    FROM reservations r
    JOIN users u ON u.id = r.user_id
    JOIN equipment e ON e.id = r.equipment_id
    LEFT JOIN users d ON d.id = r.decided_by`;

/** Repository pattern: all SQL touching the `reservations` table. */
export class ReservationRepository {
  async findDetailById(db: Queryable, id: number): Promise<ReservationDetailRow | null> {
    const { rows } = await db.query<ReservationDetailRow>(`${DETAIL_SELECT} WHERE r.id = $1`, [id]);
    return rows[0] ?? null;
  }

  /** SELECT ... FOR UPDATE: serialises concurrent state changes on one reservation. */
  async findByIdForUpdate(db: Queryable, id: number): Promise<ReservationRow | null> {
    const { rows } = await db.query<ReservationRow>('SELECT * FROM reservations WHERE id = $1 FOR UPDATE', [id]);
    return rows[0] ?? null;
  }

  async list(db: Queryable, query: ReservationFilter): Promise<{ rows: ReservationDetailRow[]; total: number }> {
    const filters = new Filters();
    if (query.userId) filters.add('r.user_id = ?', query.userId);
    if (query.status) filters.add('r.status = ?', query.status);
    if (query.view === 'active') filters.addFixed("r.status IN ('pending', 'approved')");
    if (query.view === 'overdue') filters.addFixed("r.status = 'approved' AND r.due_at < now()");
    if (query.view === 'history') filters.addFixed("r.status NOT IN ('pending', 'approved')");

    const total = await db.query<{ count: number }>(`SELECT COUNT(*) AS count FROM reservations r ${filters.where}`, filters.values);
    const limit = filters.param(query.pageSize);
    const offset = filters.param((query.page - 1) * query.pageSize);
    const { rows } = await db.query<ReservationDetailRow>(
      `${DETAIL_SELECT} ${filters.where} ORDER BY r.created_at DESC, r.id DESC LIMIT ${limit} OFFSET ${offset}`,
      filters.values,
    );
    return { rows, total: total.rows[0]!.count };
  }

  async listForEquipment(db: Queryable, equipmentId: number, userId?: number): Promise<ReservationDetailRow[]> {
    const { rows } = await db.query<ReservationDetailRow>(
      `${DETAIL_SELECT} WHERE r.equipment_id = $1 AND ($2::int IS NULL OR r.user_id = $2::int)
        ORDER BY r.created_at DESC, r.id DESC`,
      [equipmentId, userId ?? null],
    );
    return rows;
  }

  async insert(db: Queryable, data: NewReservation): Promise<number> {
    const { rows } = await db.query<{ id: number }>(
      `INSERT INTO reservations
         (user_id, equipment_id, purpose, due_at, status, decided_by, decided_at, decision_note,
          checked_out_at, returned_at, received_by, created_at)
       VALUES ($1, $2, $3, $4, COALESCE($5::reservation_status, 'pending'), $6, $7, $8, $9, $10, $11,
               COALESCE($12::timestamptz, now()))
       RETURNING id`,
      [
        data.userId,
        data.equipmentId,
        data.purpose,
        data.dueAt,
        data.status ?? null,
        data.decidedBy ?? null,
        data.decidedAt ?? null,
        data.decisionNote ?? null,
        data.checkedOutAt ?? null,
        data.returnedAt ?? null,
        data.receivedBy ?? null,
        data.createdAt ?? null,
      ],
    );
    return rows[0]!.id;
  }

  async markCancelled(db: Queryable, id: number): Promise<void> {
    await db.query("UPDATE reservations SET status = 'cancelled' WHERE id = $1", [id]);
  }

  async markApproved(db: Queryable, id: number, decidedBy: number): Promise<void> {
    await db.query(
      "UPDATE reservations SET status = 'approved', decided_by = $2, decided_at = now(), checked_out_at = now() WHERE id = $1",
      [id, decidedBy],
    );
  }

  async markRejected(db: Queryable, id: number, decidedBy: number, reason: string): Promise<void> {
    await db.query(
      "UPDATE reservations SET status = 'rejected', decided_by = $2, decided_at = now(), decision_note = $3 WHERE id = $1",
      [id, decidedBy, reason],
    );
  }

  async markReturned(db: Queryable, id: number, status: 'returned_ok' | 'returned_faulty', receivedBy: number): Promise<void> {
    await db.query('UPDATE reservations SET status = $2, returned_at = now(), received_by = $3 WHERE id = $1', [id, status, receivedBy]);
  }

  async countActiveForUser(db: Queryable, userId: number): Promise<number> {
    const { rows } = await db.query<{ count: number }>(
      "SELECT COUNT(*) AS count FROM reservations WHERE user_id = $1 AND status IN ('pending', 'approved')",
      [userId],
    );
    return rows[0]!.count;
  }

  async countOverdueForUser(db: Queryable, userId: number): Promise<number> {
    const { rows } = await db.query<{ count: number }>(
      "SELECT COUNT(*) AS count FROM reservations WHERE user_id = $1 AND status = 'approved' AND due_at < now()",
      [userId],
    );
    return rows[0]!.count;
  }

  /** Dashboard numbers: pending requests, loans currently checked out, and how many of those are overdue. */
  async countForDashboard(db: Queryable): Promise<{ pending: number; active: number; overdue: number }> {
    const { rows } = await db.query<{ pending: number; active: number; overdue: number }>(
      `SELECT COUNT(*) FILTER (WHERE status = 'pending') AS pending,
              COUNT(*) FILTER (WHERE status = 'approved') AS active,
              COUNT(*) FILTER (WHERE status = 'approved' AND due_at < now()) AS overdue
         FROM reservations`,
    );
    const row = rows[0]!;
    return { pending: row.pending, active: row.active, overdue: row.overdue };
  }
}
