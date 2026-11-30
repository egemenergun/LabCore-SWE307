import cors from 'cors';
import express, { Router, type Express } from 'express';
import helmet from 'helmet';
import { pinoHttp } from 'pino-http';
import { buildContainer, type Container } from './container.js';
import { config } from './config.js';
import { logger } from './logger.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { createRequireAuth } from './middleware/requireAuth.js';
import { createAuditRouter } from './routes/audit.routes.js';
import { createAuthRouter } from './routes/auth.routes.js';
import { createDashboardRouter } from './routes/dashboard.routes.js';
import { createEquipmentRouter } from './routes/equipment.routes.js';
import { createReservationRouter } from './routes/reservation.routes.js';
import { createTicketRouter } from './routes/ticket.routes.js';
import { createUserRouter } from './routes/user.routes.js';
import { createSessionMiddleware } from './session.js';

/**
 * Builds the Express app. The middleware order is the Chain of Responsibility from the contract:
 * logging -> helmet -> cors -> json -> session -> (requireAuth -> requireRole -> validate -> handler) -> errorHandler.
 */
export function createApp(container: Container = buildContainer()): Express {
  const app = express();
  const requireAuth = createRequireAuth(container.users);
  const { services } = container;

  app.disable('x-powered-by');
  app.use(pinoHttp({ logger, autoLogging: !config.isTest }));
  app.use(helmet());
  app.use(cors({ origin: config.corsOrigin, credentials: true }));
  app.use(express.json({ limit: '100kb' }));
  app.use(createSessionMiddleware());

  const api = Router();
  api.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });
  api.use('/auth', createAuthRouter(services.auth, container.users, requireAuth));
  api.use('/dashboard', requireAuth, createDashboardRouter(services.dashboard));
  api.use('/equipment', requireAuth, createEquipmentRouter(services.equipment));
  api.use('/reservations', requireAuth, createReservationRouter(services.reservations));
  api.use('/tickets', requireAuth, createTicketRouter(services.tickets));
  api.use('/users', requireAuth, createUserRouter(services.users));
  api.use('/audit-logs', requireAuth, createAuditRouter(services.audit));

  app.use('/api', api);
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}
