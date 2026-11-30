import {
  RESERVATION_ACTION_ROLES,
  RESERVATION_TRANSITIONS,
  type ReservationAction,
  type ReservationStatus,
  type Role,
} from '@labcore/shared';
import { ConflictError, ForbiddenError } from '../errors.js';

/**
 * State pattern: the reservation lifecycle is a table of allowed (status, action) pairs.
 * `transition` returns the next status or throws ForbiddenError (wrong role) / ConflictError (illegal move).
 */
export class ReservationStateMachine {
  transition(from: ReservationStatus, action: ReservationAction, actorRole: Role): ReservationStatus {
    if (!RESERVATION_ACTION_ROLES[action].includes(actorRole)) {
      throw new ForbiddenError(`Role '${actorRole}' may not ${action.replace('_', ' ')} a reservation`);
    }
    const next = RESERVATION_TRANSITIONS[from][action];
    if (next === undefined) {
      throw new ConflictError(`Cannot ${action.replace('_', ' ')} a reservation that is ${from.replace('_', ' ')}`);
    }
    return next;
  }
}
