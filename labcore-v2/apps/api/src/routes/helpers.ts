import type { Request } from 'express';
import { UnauthenticatedError, ValidationError } from '../errors.js';
import type { AuthUser } from '../types.js';

/** The authenticated caller; only valid on routes mounted behind requireAuth. */
export function actorOf(req: Request): AuthUser {
  if (!req.user) throw new UnauthenticatedError();
  return req.user;
}

/** Parses a positive integer path parameter, otherwise 400. */
export function idParam(req: Request, name = 'id'): number {
  const raw = req.params[name];
  const id = Number(raw);
  if (typeof raw !== 'string' || !/^\d+$/.test(raw) || !Number.isSafeInteger(id) || id < 1) {
    throw new ValidationError(`'${name}' must be a positive integer`);
  }
  return id;
}
