import type { CreateEquipmentInput, EquipmentQuery, EquipmentStatus, UpdateEquipmentInput } from '@labcore/shared';
import type { Queryable } from '../db/pool.js';
import { Filters, escapeLike } from './Filters.js';
import type { EquipmentRow } from './rows.js';

const UPDATABLE_COLUMNS = {
  assetCode: 'asset_code',
  name: 'name',
  category: 'category',
  labLocation: 'lab_location',
  description: 'description',
} as const;

export interface NewEquipment extends CreateEquipmentInput {
  status?: EquipmentStatus;
}

/** Repository pattern: all SQL touching the `equipment` table. */
export class EquipmentRepository {
  async findById(db: Queryable, id: number): Promise<EquipmentRow | null> {
    const { rows } = await db.query<EquipmentRow>('SELECT * FROM equipment WHERE id = $1', [id]);
    return rows[0] ?? null;
  }

  /** SELECT ... FOR UPDATE: blocks concurrent status changes on this item until the transaction ends. */
  async findByIdForUpdate(db: Queryable, id: number): Promise<EquipmentRow | null> {
    const { rows } = await db.query<EquipmentRow>('SELECT * FROM equipment WHERE id = $1 FOR UPDATE', [id]);
    return rows[0] ?? null;
  }

  async list(db: Queryable, query: EquipmentQuery): Promise<{ rows: EquipmentRow[]; total: number }> {
    const filters = new Filters();
    if (query.status) filters.add('status = ?', query.status);
    if (query.category) filters.add('category = ?', query.category);
    if (query.q) {
      filters.add("(asset_code ILIKE ? OR name ILIKE ? OR COALESCE(description, '') ILIKE ?)", `%${escapeLike(query.q)}%`);
    }
    const total = await db.query<{ count: number }>(`SELECT COUNT(*) AS count FROM equipment ${filters.where}`, filters.values);
    const limit = filters.param(query.pageSize);
    const offset = filters.param((query.page - 1) * query.pageSize);
    const { rows } = await db.query<EquipmentRow>(
      `SELECT * FROM equipment ${filters.where} ORDER BY asset_code LIMIT ${limit} OFFSET ${offset}`,
      filters.values,
    );
    return { rows, total: total.rows[0]!.count };
  }

  async listCategories(db: Queryable): Promise<string[]> {
    const { rows } = await db.query<{ category: string }>('SELECT DISTINCT category FROM equipment ORDER BY category');
    return rows.map((r) => r.category);
  }

  async insert(db: Queryable, input: NewEquipment): Promise<EquipmentRow> {
    const { rows } = await db.query<EquipmentRow>(
      `INSERT INTO equipment (asset_code, name, category, lab_location, description, status)
       VALUES ($1, $2, $3, $4, $5, COALESCE($6::equipment_status, 'available')) RETURNING *`,
      [input.assetCode, input.name, input.category, input.labLocation, input.description ?? null, input.status ?? null],
    );
    return rows[0]!;
  }

  async update(db: Queryable, id: number, input: UpdateEquipmentInput): Promise<EquipmentRow> {
    const assignments: string[] = [];
    const values: unknown[] = [id];
    for (const [key, column] of Object.entries(UPDATABLE_COLUMNS)) {
      const value = input[key as keyof typeof UPDATABLE_COLUMNS];
      if (value === undefined) continue;
      values.push(value);
      assignments.push(`${column} = $${values.length}`);
    }
    const { rows } = await db.query<EquipmentRow>(
      `UPDATE equipment SET ${[...assignments, 'updated_at = now()'].join(', ')} WHERE id = $1 RETURNING *`,
      values,
    );
    return rows[0]!;
  }

  async setStatus(db: Queryable, id: number, status: EquipmentStatus): Promise<EquipmentRow> {
    const { rows } = await db.query<EquipmentRow>(
      'UPDATE equipment SET status = $2, updated_at = now() WHERE id = $1 RETURNING *',
      [id, status],
    );
    return rows[0]!;
  }

  async countByStatus(db: Queryable): Promise<Record<EquipmentStatus, number>> {
    const counts: Record<EquipmentStatus, number> = { available: 0, reserved: 0, checked_out: 0, under_maintenance: 0, retired: 0 };
    const { rows } = await db.query<{ status: EquipmentStatus; count: number }>(
      'SELECT status, COUNT(*) AS count FROM equipment GROUP BY status',
    );
    for (const row of rows) counts[row.status] = row.count;
    return counts;
  }
}
