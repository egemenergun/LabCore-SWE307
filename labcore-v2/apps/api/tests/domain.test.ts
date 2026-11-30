import { describe, expect, it } from 'vitest';
import { ReservationEligibilityPolicy } from '../src/domain/ReservationEligibilityPolicy.js';
import { ReservationStateMachine } from '../src/domain/ReservationStateMachine.js';
import { TicketStateMachine } from '../src/domain/TicketStateMachine.js';
import { ConflictError, ForbiddenError, ValidationError } from '../src/errors.js';

describe('domain rules (pure unit tests)', () => {
  const reservations = new ReservationStateMachine();
  const tickets = new TicketStateMachine();
  const policy = new ReservationEligibilityPolicy();
  const now = new Date('2026-01-01T10:00:00Z');
  const base = { equipmentStatus: 'available' as const, overdueCount: 0, activeCount: 0, now, dueAt: new Date('2026-01-05T10:00:00Z') };

  it('reservation state machine follows the transition table', () => {
    expect(reservations.transition('pending', 'approve', 'staff')).toBe('approved');
    expect(reservations.transition('approved', 'return_faulty', 'admin')).toBe('returned_faulty');
    expect(reservations.transition('pending', 'cancel', 'student')).toBe('cancelled');
  });

  it('reservation state machine throws Conflict for illegal moves and Forbidden for wrong roles', () => {
    expect(() => reservations.transition('approved', 'approve', 'staff')).toThrow(ConflictError);
    expect(() => reservations.transition('returned_ok', 'cancel', 'student')).toThrow(ConflictError);
    expect(() => reservations.transition('pending', 'approve', 'student')).toThrow(ForbiddenError);
  });

  it('ticket state machine allows open -> in_progress -> resolved only', () => {
    expect(tickets.transition('open', 'start', 'technician')).toBe('in_progress');
    expect(tickets.transition('in_progress', 'resolve', 'technician')).toBe('resolved');
    expect(tickets.transition('open', 'assign', 'staff')).toBe('open');
    expect(() => tickets.transition('open', 'resolve', 'technician')).toThrow(ConflictError);
    expect(() => tickets.transition('resolved', 'start', 'technician')).toThrow(ConflictError);
    expect(() => tickets.transition('open', 'start', 'staff')).toThrow(ForbiddenError);
  });

  it('eligibility policy accepts a valid request and reports the first failing rule', () => {
    expect(() => policy.assertEligible(base)).not.toThrow();
    expect(() => policy.assertEligible({ ...base, equipmentStatus: 'reserved', overdueCount: 1 })).toThrow('Equipment is not available');
    expect(() => policy.assertEligible({ ...base, overdueCount: 1, activeCount: 3 })).toThrow('You have overdue equipment; return it first');
    expect(() => policy.assertEligible({ ...base, activeCount: 3 })).toThrow('Maximum of 3 active reservations reached');
  });

  it('eligibility policy enforces the due-date window (future, at most 14 days)', () => {
    expect(() => policy.assertEligible({ ...base, dueAt: now })).toThrow(ValidationError);
    expect(() => policy.assertEligible({ ...base, dueAt: new Date('2026-01-15T10:00:01Z') })).toThrow(ValidationError);
    expect(() => policy.assertEligible({ ...base, dueAt: new Date('2026-01-15T10:00:00Z') })).not.toThrow();
  });
});
