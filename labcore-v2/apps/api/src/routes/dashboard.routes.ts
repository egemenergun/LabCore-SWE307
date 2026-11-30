import { Router } from 'express';
import type { DashboardService } from '../services/DashboardService.js';

export function createDashboardRouter(dashboard: DashboardService): Router {
  const router = Router();
  router.get('/stats', async (_req, res) => {
    res.json(await dashboard.getStats());
  });
  return router;
}
