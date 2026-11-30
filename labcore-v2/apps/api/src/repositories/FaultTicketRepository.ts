import type { TicketPriority, TicketStatus } from '@labcore/shared';
import type { Queryable } from '../db/pool.js';
import { Filters } from './Filters.js';
import type { FaultTicketDetailRow, FaultTicketRow } from './rows.js';

export interface NewFaultTicket {
  equipmentId: number;
  reservationId: number | null;
  reportedBy: number;
  assignedTo: number | null;
  issueDescription: string;
  priority: TicketPriority;
  status?: TicketStatus;
  resolutionNote?: string | null;
  createdAt?: Date;
  startedAt?: Date | null;
  resolvedAt?: Date | null;
}

export interface TicketFilter {
  status?: TicketStatus;
  priority?: TicketPriority;
  assignedTo?: number;
  page: number;
  pageSize: number;
}

export interface TicketStats {
  open: number;
  inProgress: number;
  resolvedLast30Days: number;
  avgResolutionHours: number | null;
}

const DETAIL_SELECT = `
  SELECT t.*, e.asset_code, e.name AS equipment_name, e.lab_location,
         rb.full_name AS reported_by_name, a.full_name AS assigned_to_name
    FROM fault_tickets t
    JOIN equipment e ON e.id = t.equipment_id
    JOIN users rb ON rb.id = t.reported_by
    LEFT JOIN users a ON a.id = t.assigned_to`;

/** Repository pattern: all SQL touching the `fault_tickets` table. */
export class FaultTicketRepository {
  async findDetailById(db: Queryable, id: number): Promise<FaultTicketDetailRow | null> {
    const { rows } = await db.query<FaultTicketDetailRow>(`${DETAIL_SELECT} WHERE t.id = $1`, [id]);
    return rows[0] ?? null;
  }

  /** SELECT ... FOR UPDATE: serialises concurrent state changes on one ticket. */
  async findByIdForUpdate(db: Queryable, id: number): Promise<FaultTicketRow | null> {
    const { rows } = await db.query<FaultTicketRow>('SELECT * FROM fault_tickets WHERE id = $1 FOR UPDATE', [id]);
    return rows[0] ?? null;
  }

  /** Open first, then in progress, then resolved; inside a status high priority first, newest first. */
  async list(db: Queryable, query: TicketFilter): Promise<{ rows: FaultTicketDetailRow[]; total: number }> {
    const filters = new Filters();
    if (query.status) filters.add('t.status = ?', query.status);
    if (query.priority) filters.add('t.priority = ?', query.priority);
    if (query.assignedTo) filters.add('t.assigned_to = ?', query.assignedTo);

    const total = await db.query<{ count: number }>(`SELECT COUNT(*) AS count FROM fault_tickets t ${filters.where}`, filters.values);
    const limit = filters.param(query.pageSize);
    const offset = filters.param((query.page - 1) * query.pageSize);
    const { rows } = await db.query<FaultTicketDetailRow>(
      `${DETAIL_SELECT} ${filters.where}
        ORDER BY CASE t.status WHEN 'open' THEN 0 WHEN 'in_progress' THEN 1 ELSE 2 END,
                 CASE t.priority WHEN 'high' THEN 0 WHEN 'medium' THEN 1 ELSE 2 END,
                 t.created_at DESC, t.id DESC
        LIMIT ${limit} OFFSET ${offset}`,
      filters.values,
    );
    return { rows, total: total.rows[0]!.count };
  }

  async listForEquipment(db: Queryable, equipmentId: number): Promise<FaultTicketDetailRow[]> {
    const { rows } = await db.query<FaultTicketDetailRow>(
      `${DETAIL_SELECT} WHERE t.equipment_id = $1 ORDER BY t.created_at DESC, t.id DESC`,
      [equipmentId],
    );
    return rows;
  }

  async insert(db: Queryable, data: NewFaultTicket): Promise<number> {
    const { rows } = await db.query<{ id: number }>(
      `INSERT INTO fault_tickets
         (equipment_id, reservation_id, reported_by, assigned_to, issue_description, priority, status,
          resolution_note, created_at, started_at, resolved_at)
       VALUES ($1, $2, $3, $4, $5, $6, COALESCE($7::ticket_status, 'open'), $8, COALESCE($9::timestamptz, now()), $10, $11)
       RETURNING id`,
      [
        data.equipmentId,
        data.reservationId,
        data.reportedBy,
        data.assignedTo,
        data.issueDescription,
        data.priority,
        data.status ?? null,
        data.resolutionNote ?? null,
        data.createdAt ?? null,
        data.startedAt ?? null,
        data.resolvedAt ?? null,
      ],
    );
    return rows[0]!.id;
  }

  async setAssignee(db: Queryable, id: number, technicianId: number): Promise<void> {
    await db.query('UPDATE fault_tickets SET assigned_to = $2 WHERE id = $1', [id, technicianId]);
  }

  async markStarted(db: Queryable, id: number, technicianId: number): Promise<void> {
    await db.query("UPDATE fault_tickets SET status = 'in_progress', started_at = now(), assigned_to = $2 WHERE id = $1", [id, technicianId]);
  }

  async markResolved(db: Queryable, id: number, resolutionNote: string): Promise<void> {
    await db.query("UPDATE fault_tickets SET status = 'resolved', resolved_at = now(), resolution_note = $2 WHERE id = $1", [id, resolutionNote]);
  }

  async stats(db: Queryable): Promise<TicketStats> {
    const { rows } = await db.query<{ open: number; in_progress: number; resolved_recent: number; avg_hours: number | null }>(
      `SELECT COUNT(*) FILTER (WHERE status = 'open') AS open,
              COUNT(*) FILTER (WHERE status = 'in_progress') AS in_progress,
              COUNT(*) FILTER (WHERE status = 'resolved' AND resolved_at >= now() - interval '30 days') AS resolved_recent,
              ROUND((AVG(EXTRACT(EPOCH FROM (resolved_at - created_at))) FILTER (WHERE status = 'resolved') / 3600.0)::numeric, 1)::float8 AS avg_hours
         FROM fault_tickets`,
    );
    const row = rows[0]!;
    return { open: row.open, inProgress: row.in_progress, resolvedLast30Days: row.resolved_recent, avgResolutionHours: row.avg_hours };
  }

  async mostFaultyEquipment(db: Queryable, limit: number): Promise<{ equipmentId: number; assetCode: string; name: string; ticketCount: number }[]> {
    const { rows } = await db.query<{ equipment_id: number; asset_code: string; name: string; ticket_count: number }>(
      `SELECT e.id AS equipment_id, e.asset_code, e.name, COUNT(t.id) AS ticket_count
         FROM fault_tickets t JOIN equipment e ON e.id = t.equipment_id
        GROUP BY e.id ORDER BY ticket_count DESC, e.asset_code LIMIT $1`,
      [limit],
    );
    return rows.map((r) => ({ equipmentId: r.equipment_id, assetCode: r.asset_code, name: r.name, ticketCount: r.ticket_count }));
  }
}
