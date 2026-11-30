import type { AssignTicketInput, FaultTicketDTO, Paginated, ResolveTicketInput, TicketQuery } from '@labcore/shared';
import type { PoolClient } from 'pg';
import { pool, withTransaction, type Queryable } from '../db/pool.js';
import type { DomainEventBus } from '../domain/events.js';
import type { TicketStateMachine } from '../domain/TicketStateMachine.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../errors.js';
import { toFaultTicketDTO } from '../mappers.js';
import type { EquipmentRepository } from '../repositories/EquipmentRepository.js';
import type { FaultTicketRepository } from '../repositories/FaultTicketRepository.js';
import type { FaultTicketRow } from '../repositories/rows.js';
import type { UserRepository } from '../repositories/UserRepository.js';
import type { AuthUser } from '../types.js';

/** Fault-ticket use cases: list, (re)assign, start and resolve. Resolving releases the equipment back to `available`. */
export class FaultTicketService {
  constructor(
    private readonly tickets: FaultTicketRepository,
    private readonly equipment: EquipmentRepository,
    private readonly users: UserRepository,
    private readonly machine: TicketStateMachine,
    private readonly bus: DomainEventBus,
  ) {}

  async list(actor: AuthUser, query: TicketQuery): Promise<Paginated<FaultTicketDTO>> {
    const assignedTo = query.assignedTo === 'me' ? actor.id : query.assignedTo;
    const { rows, total } = await this.tickets.list(pool, { ...query, assignedTo });
    return { items: rows.map(toFaultTicketDTO), total, page: query.page, pageSize: query.pageSize };
  }

  async getById(id: number): Promise<FaultTicketDTO> {
    return this.load(pool, id);
  }

  async assign(actor: AuthUser, id: number, input: AssignTicketInput): Promise<FaultTicketDTO> {
    return withTransaction(async (tx) => {
      const current = await this.lock(tx, id);
      this.machine.transition(current.status, 'assign', actor.role);
      const technician = await this.users.findById(tx, input.technicianId);
      if (!technician) throw new NotFoundError('Technician not found');
      if (technician.role !== 'technician' || !technician.is_active) {
        throw new ConflictError('Selected user is not an active technician');
      }
      await this.tickets.setAssignee(tx, id, technician.id);
      await this.bus.publish(
        { type: 'FaultTicketAssigned', actorId: actor.id, entity: 'fault_ticket', entityId: id, fromStatus: current.status, toStatus: current.status, details: { technicianId: technician.id, previousTechnicianId: current.assigned_to, automatic: false } },
        tx,
      );
      return this.load(tx, id);
    });
  }

  /** A technician may start an unassigned ticket (taking it) or one assigned to themselves. */
  async start(actor: AuthUser, id: number): Promise<FaultTicketDTO> {
    return withTransaction(async (tx) => {
      const current = await this.lock(tx, id);
      const next = this.machine.transition(current.status, 'start', actor.role);
      if (current.assigned_to !== null && current.assigned_to !== actor.id) {
        throw new ForbiddenError('This ticket is assigned to another technician');
      }
      await this.tickets.markStarted(tx, id, actor.id);
      await this.bus.publish({ type: 'FaultTicketStarted', actorId: actor.id, entity: 'fault_ticket', entityId: id, fromStatus: current.status, toStatus: next }, tx);
      return this.load(tx, id);
    });
  }

  async resolve(actor: AuthUser, id: number, input: ResolveTicketInput): Promise<FaultTicketDTO> {
    return withTransaction(async (tx) => {
      const current = await this.lock(tx, id);
      const next = this.machine.transition(current.status, 'resolve', actor.role);
      if (current.assigned_to !== actor.id) {
        throw new ForbiddenError('Only the assigned technician can resolve this ticket');
      }
      await this.equipment.findByIdForUpdate(tx, current.equipment_id);
      await this.tickets.markResolved(tx, id, input.resolutionNote);
      await this.equipment.setStatus(tx, current.equipment_id, 'available');
      await this.bus.publish(
        { type: 'FaultTicketResolved', actorId: actor.id, entity: 'fault_ticket', entityId: id, fromStatus: current.status, toStatus: next, details: { equipmentId: current.equipment_id } },
        tx,
      );
      return this.load(tx, id);
    });
  }

  private async lock(tx: PoolClient, id: number): Promise<FaultTicketRow> {
    const row = await this.tickets.findByIdForUpdate(tx, id);
    if (!row) throw new NotFoundError('Ticket not found');
    return row;
  }

  private async load(db: Queryable, id: number): Promise<FaultTicketDTO> {
    const row = await this.tickets.findDetailById(db, id);
    if (!row) throw new NotFoundError('Ticket not found');
    return toFaultTicketDTO(row);
  }
}
