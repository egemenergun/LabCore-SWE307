import {
  RESERVATION_ACTION_ROLES,
  TICKET_ACTION_ROLES,
  canTransitionReservation,
  canTransitionTicket,
  type ReservationAction,
  type ReservationStatus,
  type Role,
  type TicketAction,
  type TicketStatus,
} from '@labcore/shared';

/** UI-side mirror of the backend rules: the role may act AND the status allows it. */
export function canReservation(role: Role, action: ReservationAction, status: ReservationStatus): boolean {
  return RESERVATION_ACTION_ROLES[action].includes(role) && canTransitionReservation(status, action);
}

export function canTicket(role: Role, action: TicketAction, status: TicketStatus): boolean {
  return TICKET_ACTION_ROLES[action].includes(role) && canTransitionTicket(status, action);
}

export const isStaffLike = (role: Role) => role === 'staff' || role === 'admin';
