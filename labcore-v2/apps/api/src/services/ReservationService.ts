import { EQUIPMENT_STATUS_AFTER_RESERVATION, BUSINESS_RULES } from '@labcore/shared';
import type {
  CreateReservationInput,
  FaultTicketDTO,
  Paginated,
  RejectReservationInput,
  ReservationDTO,
  ReservationQuery,
  ReturnReservationInput,
} from '@labcore/shared';
import type { PoolClient } from 'pg';
import type { AssignmentStrategy } from '../assignment/AssignmentStrategy.js';
import { pool, withTransaction } from '../db/pool.js';
import { isUniqueViolation } from '../db/pgErrors.js';
import type { DomainEventBus } from '../domain/events.js';
import type { ReservationEligibilityPolicy } from '../domain/ReservationEligibilityPolicy.js';
import type { ReservationStateMachine } from '../domain/ReservationStateMachine.js';
import { ConflictError, ForbiddenError, NotFoundError } from '../errors.js';
import { toFaultTicketDTO, toReservationDTO } from '../mappers.js';
import type { EquipmentRepository } from '../repositories/EquipmentRepository.js';
import type { FaultTicketRepository } from '../repositories/FaultTicketRepository.js';
import type { ReservationRepository } from '../repositories/ReservationRepository.js';
import type { ReservationRow } from '../repositories/rows.js';
import type { UserRepository } from '../repositories/UserRepository.js';
import type { AuthUser } from '../types.js';

const ACTIVE_RESERVATION_INDEX = 'uq_active_reservation_per_equipment';
const DAY_MS = 24 * 60 * 60 * 1000;

export interface ReturnResult {
  reservation: ReservationDTO;
  ticket: FaultTicketDTO | null;
}

/**
 * Reservation use cases. Every state change runs in one transaction (Unit of Work), locks the rows it touches,
 * asks the state machine whether the move is legal and publishes domain events that end up in the audit log.
 */
export class ReservationService {
  constructor(
    private readonly reservations: ReservationRepository,
    private readonly equipment: EquipmentRepository,
    private readonly tickets: FaultTicketRepository,
    private readonly users: UserRepository,
    private readonly machine: ReservationStateMachine,
    private readonly policy: ReservationEligibilityPolicy,
    private readonly assignment: AssignmentStrategy,
    private readonly bus: DomainEventBus,
  ) {}

  async list(actor: AuthUser, query: ReservationQuery): Promise<Paginated<ReservationDTO>> {
    const { rows, total } = await this.reservations.list(pool, {
      ...query,
      userId: actor.role === 'student' ? actor.id : undefined,
    });
    const now = new Date();
    return { items: rows.map((row) => toReservationDTO(row, now)), total, page: query.page, pageSize: query.pageSize };
  }

  async create(actor: AuthUser, input: CreateReservationInput): Promise<ReservationDTO> {
    try {
      return await withTransaction(async (tx) => {
        await this.users.lockById(tx, actor.id);
        const item = await this.equipment.findByIdForUpdate(tx, input.equipmentId);
        const now = new Date();
        const dueAt = input.dueAt ? new Date(input.dueAt) : new Date(now.getTime() + BUSINESS_RULES.DEFAULT_LOAN_DAYS * DAY_MS);
        this.policy.assertEligible({
          equipmentStatus: item?.status ?? null,
          overdueCount: await this.reservations.countOverdueForUser(tx, actor.id),
          activeCount: await this.reservations.countActiveForUser(tx, actor.id),
          dueAt,
          now,
        });
        const id = await this.reservations.insert(tx, { userId: actor.id, equipmentId: input.equipmentId, purpose: input.purpose, dueAt });
        await this.equipment.setStatus(tx, input.equipmentId, EQUIPMENT_STATUS_AFTER_RESERVATION.pending!);
        await this.bus.publish(
          { type: 'ReservationCreated', actorId: actor.id, entity: 'reservation', entityId: id, toStatus: 'pending', details: { equipmentId: input.equipmentId, dueAt: dueAt.toISOString() } },
          tx,
        );
        return this.load(tx, id);
      });
    } catch (error) {
      if (isUniqueViolation(error, ACTIVE_RESERVATION_INDEX)) throw new ConflictError('Equipment is not available');
      throw error;
    }
  }

  async cancel(actor: AuthUser, id: number): Promise<ReservationDTO> {
    return withTransaction(async (tx) => {
      const current = await this.lock(tx, id);
      if (current.user_id !== actor.id) throw new ForbiddenError('You can only cancel your own reservations');
      const next = this.machine.transition(current.status, 'cancel', actor.role);
      await this.equipment.findByIdForUpdate(tx, current.equipment_id);
      await this.reservations.markCancelled(tx, id);
      await this.equipment.setStatus(tx, current.equipment_id, EQUIPMENT_STATUS_AFTER_RESERVATION[next]!);
      await this.bus.publish({ type: 'ReservationCancelled', actorId: actor.id, entity: 'reservation', entityId: id, fromStatus: current.status, toStatus: next }, tx);
      return this.load(tx, id);
    });
  }

  /** Approving doubles as the hand-over: the item is checked out immediately. */
  async approve(actor: AuthUser, id: number): Promise<ReservationDTO> {
    return withTransaction(async (tx) => {
      const current = await this.lock(tx, id);
      const next = this.machine.transition(current.status, 'approve', actor.role);
      await this.equipment.findByIdForUpdate(tx, current.equipment_id);
      await this.reservations.markApproved(tx, id, actor.id);
      await this.equipment.setStatus(tx, current.equipment_id, EQUIPMENT_STATUS_AFTER_RESERVATION[next]!);
      await this.bus.publish({ type: 'ReservationApproved', actorId: actor.id, entity: 'reservation', entityId: id, fromStatus: current.status, toStatus: next }, tx);
      return this.load(tx, id);
    });
  }

  async reject(actor: AuthUser, id: number, input: RejectReservationInput): Promise<ReservationDTO> {
    return withTransaction(async (tx) => {
      const current = await this.lock(tx, id);
      const next = this.machine.transition(current.status, 'reject', actor.role);
      await this.equipment.findByIdForUpdate(tx, current.equipment_id);
      await this.reservations.markRejected(tx, id, actor.id, input.reason);
      await this.equipment.setStatus(tx, current.equipment_id, EQUIPMENT_STATUS_AFTER_RESERVATION[next]!);
      await this.bus.publish(
        { type: 'ReservationRejected', actorId: actor.id, entity: 'reservation', entityId: id, fromStatus: current.status, toStatus: next, details: { reason: input.reason } },
        tx,
      );
      return this.load(tx, id);
    });
  }

  /**
   * Return inspection. A faulty return is ONE transaction: reservation -> returned_faulty, equipment ->
   * under_maintenance, a fault ticket is opened and auto-assigned, and every step is written to the audit log.
   */
  async returnItem(actor: AuthUser, id: number, input: ReturnReservationInput): Promise<ReturnResult> {
    return withTransaction(async (tx) => {
      const current = await this.lock(tx, id);
      const faulty = input.condition === 'faulty';
      const next = this.machine.transition(current.status, faulty ? 'return_faulty' : 'return_ok', actor.role) as 'returned_ok' | 'returned_faulty';
      await this.equipment.findByIdForUpdate(tx, current.equipment_id);
      await this.reservations.markReturned(tx, id, next, actor.id);
      await this.equipment.setStatus(tx, current.equipment_id, EQUIPMENT_STATUS_AFTER_RESERVATION[next]!);

      if (!faulty) {
        await this.bus.publish({ type: 'EquipmentReturnedOk', actorId: actor.id, entity: 'reservation', entityId: id, fromStatus: current.status, toStatus: next }, tx);
        return { reservation: await this.load(tx, id), ticket: null };
      }

      await this.bus.publish(
        { type: 'EquipmentReturnedFaulty', actorId: actor.id, entity: 'reservation', entityId: id, fromStatus: current.status, toStatus: next, details: { equipmentId: current.equipment_id } },
        tx,
      );
      const ticketId = await this.openFaultTicket(tx, actor, current, input);
      const ticketRow = await this.tickets.findDetailById(tx, ticketId);
      return { reservation: await this.load(tx, id), ticket: toFaultTicketDTO(ticketRow!) };
    });
  }

  private async openFaultTicket(
    tx: PoolClient,
    actor: AuthUser,
    reservation: ReservationRow,
    input: Extract<ReturnReservationInput, { condition: 'faulty' }>,
  ): Promise<number> {
    const technicianId = await this.assignment.pickTechnician(tx);
    const ticketId = await this.tickets.insert(tx, {
      equipmentId: reservation.equipment_id,
      reservationId: reservation.id,
      reportedBy: actor.id,
      assignedTo: technicianId,
      issueDescription: input.issueDescription,
      priority: input.priority,
    });
    await this.bus.publish(
      { type: 'FaultTicketCreated', actorId: actor.id, entity: 'fault_ticket', entityId: ticketId, toStatus: 'open', details: { equipmentId: reservation.equipment_id, priority: input.priority } },
      tx,
    );
    if (technicianId !== null) {
      await this.bus.publish(
        { type: 'FaultTicketAssigned', actorId: actor.id, entity: 'fault_ticket', entityId: ticketId, fromStatus: 'open', toStatus: 'open', details: { technicianId, automatic: true } },
        tx,
      );
    }
    return ticketId;
  }

  private async lock(tx: PoolClient, id: number): Promise<ReservationRow> {
    const row = await this.reservations.findByIdForUpdate(tx, id);
    if (!row) throw new NotFoundError('Reservation not found');
    return row;
  }

  private async load(db: PoolClient, id: number): Promise<ReservationDTO> {
    const row = await this.reservations.findDetailById(db, id);
    return toReservationDTO(row!);
  }
}
