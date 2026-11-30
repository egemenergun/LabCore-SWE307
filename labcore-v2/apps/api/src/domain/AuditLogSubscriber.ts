import type { AuditLogRepository } from '../repositories/AuditLogRepository.js';
import { DOMAIN_EVENT_TYPES, type DomainEvent, type DomainEventBus } from './events.js';
import type { Queryable } from '../db/pool.js';

/** Observer pattern (concrete observer): persists every domain event as an audit_logs row in the publisher's transaction. */
export class AuditLogSubscriber {
  constructor(private readonly auditLogs: AuditLogRepository) {}

  register(bus: DomainEventBus): void {
    for (const type of DOMAIN_EVENT_TYPES) {
      bus.subscribe(type, (event, db) => this.handle(event, db));
    }
  }

  private async handle(event: DomainEvent, db: Queryable): Promise<void> {
    await this.auditLogs.insert(db, {
      actorId: event.actorId,
      entity: event.entity,
      entityId: event.entityId,
      action: event.type,
      fromStatus: event.fromStatus ?? null,
      toStatus: event.toStatus ?? null,
      details: event.details ?? null,
    });
  }
}
