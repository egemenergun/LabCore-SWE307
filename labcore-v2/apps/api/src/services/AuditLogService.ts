import type { AuditLogDTO, Paginated, auditQuerySchema } from '@labcore/shared';
import type { z } from 'zod';
import { pool } from '../db/pool.js';
import { toAuditLogDTO } from '../mappers.js';
import type { AuditLogRepository } from '../repositories/AuditLogRepository.js';

type AuditQuery = z.infer<typeof auditQuerySchema>;

/** Read side of the audit trail (the write side is the AuditLogSubscriber). */
export class AuditLogService {
  constructor(private readonly auditLogs: AuditLogRepository) {}

  async list(query: AuditQuery): Promise<Paginated<AuditLogDTO>> {
    const { rows, total } = await this.auditLogs.list(pool, query);
    return { items: rows.map(toAuditLogDTO), total, page: query.page, pageSize: query.pageSize };
  }
}
