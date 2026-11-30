import { BUSINESS_RULES, type EquipmentStatus } from '@labcore/shared';
import { ConflictError, ValidationError } from '../errors.js';

/** Facts gathered by the service so the policy itself stays pure and easy to unit-test. */
export interface EligibilityFacts {
  equipmentStatus: EquipmentStatus | null;
  overdueCount: number;
  activeCount: number;
  dueAt: Date;
  now: Date;
}

const DAY_MS = 24 * 60 * 60 * 1000;

/** Decision table C1-C4 (CONTRACT section 4), evaluated in order; the first failing rule decides the error. */
export class ReservationEligibilityPolicy {
  assertEligible(facts: EligibilityFacts): void {
    if (facts.equipmentStatus !== 'available') {
      throw new ConflictError('Equipment is not available');
    }
    if (facts.overdueCount > 0) {
      throw new ConflictError('You have overdue equipment; return it first');
    }
    if (facts.activeCount >= BUSINESS_RULES.MAX_ACTIVE_RESERVATIONS_PER_STUDENT) {
      throw new ConflictError(`Maximum of ${BUSINESS_RULES.MAX_ACTIVE_RESERVATIONS_PER_STUDENT} active reservations reached`);
    }
    const latest = facts.now.getTime() + BUSINESS_RULES.MAX_LOAN_DAYS * DAY_MS;
    if (facts.dueAt.getTime() <= facts.now.getTime()) {
      throw new ValidationError('Due date must be in the future', { fieldErrors: { dueAt: ['Due date must be in the future'] } });
    }
    if (facts.dueAt.getTime() > latest) {
      const message = `Due date must be within ${BUSINESS_RULES.MAX_LOAN_DAYS} days from now`;
      throw new ValidationError(message, { fieldErrors: { dueAt: [message] } });
    }
  }
}
