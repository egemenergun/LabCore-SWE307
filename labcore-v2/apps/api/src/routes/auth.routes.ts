import { loginSchema, type LoginInput } from '@labcore/shared';
import { Router, type RequestHandler } from 'express';
import rateLimit from 'express-rate-limit';
import { config } from '../config.js';
import { RateLimitedError } from '../errors.js';
import { toUserDTO } from '../mappers.js';
import { validate, validated } from '../middleware/validate.js';
import { SESSION_COOKIE_NAME } from '../session.js';
import type { AuthService } from '../services/AuthService.js';
import { pool } from '../db/pool.js';
import type { UserRepository } from '../repositories/UserRepository.js';

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  skip: () => config.isTest,
  handler: (_req, _res, next) => next(new RateLimitedError('Too many login attempts, try again in 15 minutes')),
});

export function createAuthRouter(auth: AuthService, users: UserRepository, requireAuth: RequestHandler): Router {
  const router = Router();

  router.post('/login', loginLimiter, validate(loginSchema, 'body'), async (req, res) => {
    const { email, password } = validated<LoginInput>(res, 'body');
    const user = await auth.login(email, password);
    await new Promise<void>((resolve, reject) => req.session.regenerate((err) => (err ? reject(err) : resolve())));
    req.session.userId = user.id;
    req.session.role = user.role;
    await new Promise<void>((resolve, reject) => req.session.save((err) => (err ? reject(err) : resolve())));
    res.json({ user });
  });

  router.post('/logout', async (req, res) => {
    await new Promise<void>((resolve, reject) => req.session.destroy((err) => (err ? reject(err) : resolve())));
    res.clearCookie(SESSION_COOKIE_NAME);
    res.status(204).end();
  });

  router.get('/me', requireAuth, async (req, res) => {
    const row = await users.findById(pool, req.user!.id);
    res.json({ user: toUserDTO(row!) });
  });

  return router;
}
