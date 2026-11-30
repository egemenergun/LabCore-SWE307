import {
  createUserSchema,
  updateUserSchema,
  userQuerySchema,
  type CreateUserInput,
  type Role,
  type UpdateUserInput,
} from '@labcore/shared';
import { Router } from 'express';
import { requireRole } from '../middleware/requireRole.js';
import { validate, validated } from '../middleware/validate.js';
import type { UserService } from '../services/UserService.js';
import { actorOf, idParam } from './helpers.js';

export function createUserRouter(users: UserService): Router {
  const router = Router();

  router.get('/', requireRole('staff', 'admin'), validate(userQuerySchema, 'query'), async (_req, res) => {
    res.json({ items: await users.list(validated<{ role?: Role }>(res, 'query').role) });
  });

  router.post('/', requireRole('admin'), validate(createUserSchema, 'body'), async (req, res) => {
    res.status(201).json(await users.create(actorOf(req), validated<CreateUserInput>(res, 'body')));
  });

  router.patch('/:id', requireRole('admin'), validate(updateUserSchema, 'body'), async (req, res) => {
    res.json(await users.update(actorOf(req), idParam(req), validated<UpdateUserInput>(res, 'body')));
  });

  return router;
}
