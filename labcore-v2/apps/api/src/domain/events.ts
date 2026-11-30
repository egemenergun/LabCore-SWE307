import type { Queryable } from '../db/pool.js';

export const DOMAIN_EVENT_TYPES = [
  'ReservationCreated',
  'ReservationCancelled',
  'ReservationApproved',
  'ReservationRejected',
  'EquipmentReturnedOk',
  'EquipmentReturnedFaulty',
  'FaultTicketCreated',
  'FaultTicketAssigned',
  'FaultTicketStarted',
  'FaultTicketResolved',
  'EquipmentCreated',
  'EquipmentUpdated',
  'EquipmentRetired',
  'UserCreated',
  'UserUpdated',
] as const;

export type DomainEventType = (typeof DOMAIN_EVENT_TYPES)[number];
export type AuditEntity = 'equipment' | 'reservation' | 'fault_ticket' | 'user';

/** Immutable fact describing something that happened in the domain. */
export interface DomainEvent {
  type: DomainEventType;
  actorId: number | null;
  entity: AuditEntity;
  entityId: number;
  fromStatus?: string | null;
  toStatus?: string | null;
  details?: Record<string, unknown> | null;
}

/** Handlers receive the publisher's database client so their writes join the publisher's transaction. */
export type DomainEventHandler = (event: DomainEvent, db: Queryable) => Promise<void>;

/**
 * Observer pattern: services publish domain events without knowing who listens;
 * subscribers (e.g. AuditLogSubscriber) react synchronously inside the same transaction.
 */
export class DomainEventBus {
  private readonly handlers = new Map<DomainEventType, DomainEventHandler[]>();

  subscribe(type: DomainEventType, handler: DomainEventHandler): void {
    this.handlers.set(type, [...(this.handlers.get(type) ?? []), handler]);
  }

  async publish(event: DomainEvent, db: Queryable): Promise<void> {
    for (const handler of this.handlers.get(event.type) ?? []) {
      await handler(event, db);
    }
  }
}
