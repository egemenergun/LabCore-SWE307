import type { Role } from '@labcore/shared';
import type { RequestHandler } from 'express';
import { ForbiddenError, UnauthenticatedError } from '../errors.js';

/** Chain of Responsibility link: lets only the listed roles through, otherwise 403. Must run after requireAuth. */
export function requireRole(...roles: Role[]): RequestHandler {
  return (req, _res, next) => {
    if (!req.user) throw new UnauthenticatedError();
    if (!roles.includes(req.user.role)) throw new ForbiddenError();
    next();
  };
}
