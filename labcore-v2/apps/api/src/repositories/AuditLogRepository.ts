import type { AuditEntity } from '../domain/events.js';
import type { Queryable } from '../db/pool.js';
import { Filters } from './Filters.js';
import type { AuditLogRow } from './rows.js';

export interface NewAuditLog {
  actorId: number | null;
  entity: AuditEntity;
  entityId: number;
  action: string;
  fromStatus?: string | null;
  toStatus?: string | null;
  details?: Record<string, unknown> | null;
  createdAt?: Date;
}

export interface AuditLogFilter {
  entity?: AuditEntity;
  entityId?: number;
  page: number;
  pageSize: number;
}

/** Repository pattern: all SQL touching the `audit_logs` table. */
export class AuditLogRepository {
  async insert(db: Queryable, log: NewAuditLog): Promise<void> {
    await db.query(
      `INSERT INTO audit_logs (actor_id, entity, entity_id, action, from_status, to_status, details, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7::jsonb, COALESCE($8::timestamptz, now()))`,
      [
        log.actorId,
        log.entity,
        log.entityId,
        log.action,
        log.fromStatus ?? null,
        log.toStatus ?? null,
        log.details ? JSON.stringify(log.details) : null,
        log.createdAt ?? null,
      ],
    );
  }

  async list(db: Queryable, query: AuditLogFilter): Promise<{ rows: AuditLogRow[]; total: number }> {
    const filters = new Filters();
    if (query.entity) filters.add('a.entity = ?', query.entity);
    if (query.entityId) filters.add('a.entity_id = ?', query.entityId);

    const total = await db.query<{ count: number }>(`SELECT COUNT(*) AS count FROM audit_logs a ${filters.where}`, filters.values);
    const limit = filters.param(query.pageSize);
    const offset = filters.param((query.page - 1) * query.pageSize);
    const { rows } = await db.query<AuditLogRow>(
      `SELECT a.*, u.full_name AS actor_name
         FROM audit_logs a LEFT JOIN users u ON u.id = a.actor_id
         ${filters.where}
        ORDER BY a.created_at DESC, a.id DESC
        LIMIT ${limit} OFFSET ${offset}`,
      filters.values,
    );
    return { rows, total: total.rows[0]!.count };
  }
}
