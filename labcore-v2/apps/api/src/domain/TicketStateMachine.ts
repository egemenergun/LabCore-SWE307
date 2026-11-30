import { TICKET_ACTION_ROLES, TICKET_TRANSITIONS, type Role, type TicketAction, type TicketStatus } from '@labcore/shared';
import { ConflictError, ForbiddenError } from '../errors.js';

/**
 * State pattern: the fault-ticket lifecycle (open -> in_progress -> resolved) as a transition table.
 * `transition` returns the next status or throws ForbiddenError (wrong role) / ConflictError (illegal move).
 */
export class TicketStateMachine {
  transition(from: TicketStatus, action: TicketAction, actorRole: Role): TicketStatus {
    if (!TICKET_ACTION_ROLES[action].includes(actorRole)) {
      throw new ForbiddenError(`Role '${actorRole}' may not ${action} a ticket`);
    }
    const next = TICKET_TRANSITIONS[from][action];
    if (next === undefined) {
      throw new ConflictError(`Cannot ${action} a ticket that is ${from.replace('_', ' ')}`);
    }
    return next;
  }
}
