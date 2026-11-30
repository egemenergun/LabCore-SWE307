import {
  createEquipmentSchema,
  equipmentQuerySchema,
  updateEquipmentSchema,
  type CreateEquipmentInput,
  type EquipmentQuery,
  type UpdateEquipmentInput,
} from '@labcore/shared';
import { Router } from 'express';
import { requireRole } from '../middleware/requireRole.js';
import { validate, validated } from '../middleware/validate.js';
import type { EquipmentService } from '../services/EquipmentService.js';
import { actorOf, idParam } from './helpers.js';

export function createEquipmentRouter(equipment: EquipmentService): Router {
  const router = Router();
  const managers = requireRole('staff', 'admin');

  router.get('/', validate(equipmentQuerySchema, 'query'), async (_req, res) => {
    res.json(await equipment.list(validated<EquipmentQuery>(res, 'query')));
  });

  router.get('/categories', async (_req, res) => {
    res.json({ categories: await equipment.listCategories() });
  });

  router.get('/:id', async (req, res) => {
    res.json(await equipment.getDetail(actorOf(req), idParam(req)));
  });

  router.post('/', managers, validate(createEquipmentSchema, 'body'), async (req, res) => {
    res.status(201).json(await equipment.create(actorOf(req), validated<CreateEquipmentInput>(res, 'body')));
  });

  router.patch('/:id', managers, validate(updateEquipmentSchema, 'body'), async (req, res) => {
    res.json(await equipment.update(actorOf(req), idParam(req), validated<UpdateEquipmentInput>(res, 'body')));
  });

  router.post('/:id/retire', managers, async (req, res) => {
    res.json(await equipment.retire(actorOf(req), idParam(req)));
  });

  return router;
}
