import { auditQuerySchema } from '@labcore/shared';
import { Router } from 'express';
import type { z } from 'zod';
import { requireRole } from '../middleware/requireRole.js';
import { validate, validated } from '../middleware/validate.js';
import type { AuditLogService } from '../services/AuditLogService.js';

export function createAuditRouter(auditLogs: AuditLogService): Router {
  const router = Router();
  router.get('/', requireRole('staff', 'admin'), validate(auditQuerySchema, 'query'), async (_req, res) => {
    res.json(await auditLogs.list(validated<z.infer<typeof auditQuerySchema>>(res, 'query')));
  });
  return router;
}
