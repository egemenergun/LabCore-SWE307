import type { RequestHandler, Response } from 'express';
import type { ZodTypeAny } from 'zod';
import { ValidationError } from '../errors.js';

/**
 * Chain of Responsibility link: parses the request body or query with a Zod schema.
 * The parsed (coerced, defaulted) value is stored in `res.locals` — read it with `validated`.
 */
export function validate(schema: ZodTypeAny, source: 'body' | 'query'): RequestHandler {
  return (req, res, next) => {
    const result = schema.safeParse(source === 'body' ? (req.body ?? {}) : req.query);
    if (!result.success) {
      throw new ValidationError('Validation failed', result.error.flatten());
    }
    res.locals[source] = result.data;
    next();
  };
}

/** Typed accessor for the value stored by `validate`, e.g. `validated<EquipmentQuery>(res, 'query')`. */
export function validated<T>(res: Response, source: 'body' | 'query'): T {
  return res.locals[source] as T;
}
