import {
  createReservationSchema,
  rejectReservationSchema,
  reservationQuerySchema,
  returnReservationSchema,
  type CreateReservationInput,
  type RejectReservationInput,
  type ReservationQuery,
  type ReturnReservationInput,
} from '@labcore/shared';
import { Router } from 'express';
import { requireRole } from '../middleware/requireRole.js';
import { validate, validated } from '../middleware/validate.js';
import type { ReservationService } from '../services/ReservationService.js';
import { actorOf, idParam } from './helpers.js';

export function createReservationRouter(reservations: ReservationService): Router {
  const router = Router();
  const desk = requireRole('staff', 'admin');

  router.get('/', validate(reservationQuerySchema, 'query'), async (req, res) => {
    res.json(await reservations.list(actorOf(req), validated<ReservationQuery>(res, 'query')));
  });

  router.post('/', requireRole('student'), validate(createReservationSchema, 'body'), async (req, res) => {
    res.status(201).json(await reservations.create(actorOf(req), validated<CreateReservationInput>(res, 'body')));
  });

  router.post('/:id/cancel', requireRole('student'), async (req, res) => {
    res.json(await reservations.cancel(actorOf(req), idParam(req)));
  });

  router.post('/:id/approve', desk, async (req, res) => {
    res.json(await reservations.approve(actorOf(req), idParam(req)));
  });

  router.post('/:id/reject', desk, validate(rejectReservationSchema, 'body'), async (req, res) => {
    res.json(await reservations.reject(actorOf(req), idParam(req), validated<RejectReservationInput>(res, 'body')));
  });

  router.post('/:id/return', desk, validate(returnReservationSchema, 'body'), async (req, res) => {
    res.json(await reservations.returnItem(actorOf(req), idParam(req), validated<ReturnReservationInput>(res, 'body')));
  });

  return router;
}
