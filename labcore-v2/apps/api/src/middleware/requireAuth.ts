import type { Role } from '@labcore/shared';
import type { NextFunction, Request, RequestHandler, Response } from 'express';
import { pool } from '../db/pool.js';
import { UnauthenticatedError } from '../errors.js';
import type { UserRepository } from '../repositories/UserRepository.js';
import type { AuthUser } from '../types.js';

declare module 'express-serve-static-core' {
  interface Request {
    user?: AuthUser;
  }
}

declare module 'express-session' {
  interface SessionData {
    userId: number;
    role: Role;
  }
}

/**
 * Chain of Responsibility link: loads the session user from the database and stops the request with 401
 * when there is no session, the user no longer exists or the account was deactivated.
 */
export function createRequireAuth(users: UserRepository): RequestHandler {
  return async (req: Request, _res: Response, next: NextFunction) => {
    const userId = req.session.userId;
    if (userId === undefined) throw new UnauthenticatedError();
    const user = await users.findById(pool, userId);
    if (!user || !user.is_active) throw new UnauthenticatedError('Your session is no longer valid');
    req.user = { id: user.id, role: user.role, fullName: user.full_name, email: user.email };
    next();
  };
}
