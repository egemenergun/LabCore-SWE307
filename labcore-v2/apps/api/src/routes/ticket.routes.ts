import {
  assignTicketSchema,
  resolveTicketSchema,
  ticketQuerySchema,
  type AssignTicketInput,
  type ResolveTicketInput,
  type TicketQuery,
} from '@labcore/shared';
import { Router } from 'express';
import { requireRole } from '../middleware/requireRole.js';
import { validate, validated } from '../middleware/validate.js';
import type { FaultTicketService } from '../services/FaultTicketService.js';
import { actorOf, idParam } from './helpers.js';

export function createTicketRouter(tickets: FaultTicketService): Router {
  const router = Router();
  router.use(requireRole('staff', 'technician', 'admin'));

  router.get('/', validate(ticketQuerySchema, 'query'), async (req, res) => {
    res.json(await tickets.list(actorOf(req), validated<TicketQuery>(res, 'query')));
  });

  router.get('/:id', async (req, res) => {
    res.json(await tickets.getById(idParam(req)));
  });

  router.post('/:id/assign', requireRole('staff', 'admin'), validate(assignTicketSchema, 'body'), async (req, res) => {
    res.json(await tickets.assign(actorOf(req), idParam(req), validated<AssignTicketInput>(res, 'body')));
  });

  router.post('/:id/start', requireRole('technician'), async (req, res) => {
    res.json(await tickets.start(actorOf(req), idParam(req)));
  });

  router.post('/:id/resolve', requireRole('technician'), validate(resolveTicketSchema, 'body'), async (req, res) => {
    res.json(await tickets.resolve(actorOf(req), idParam(req), validated<ResolveTicketInput>(res, 'body')));
  });

  return router;
}
