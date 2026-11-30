import type {
  CreateEquipmentInput,
  EquipmentDetailDTO,
  EquipmentDTO,
  EquipmentQuery,
  Paginated,
  UpdateEquipmentInput,
} from '@labcore/shared';
import { pool, withTransaction } from '../db/pool.js';
import { isUniqueViolation } from '../db/pgErrors.js';
import type { DomainEventBus } from '../domain/events.js';
import { ConflictError, NotFoundError } from '../errors.js';
import { toEquipmentDTO, toFaultTicketDTO, toReservationDTO } from '../mappers.js';
import type { EquipmentRepository } from '../repositories/EquipmentRepository.js';
import type { FaultTicketRepository } from '../repositories/FaultTicketRepository.js';
import type { ReservationRepository } from '../repositories/ReservationRepository.js';
import type { AuthUser } from '../types.js';

/** Equipment catalogue use cases: browse, detail with history, create, edit and retire. */
export class EquipmentService {
  constructor(
    private readonly equipment: EquipmentRepository,
    private readonly reservations: ReservationRepository,
    private readonly tickets: FaultTicketRepository,
    private readonly bus: DomainEventBus,
  ) {}

  async list(query: EquipmentQuery): Promise<Paginated<EquipmentDTO>> {
    const { rows, total } = await this.equipment.list(pool, query);
    return { items: rows.map(toEquipmentDTO), total, page: query.page, pageSize: query.pageSize };
  }

  async listCategories(): Promise<string[]> {
    return this.equipment.listCategories(pool);
  }

  /** Students only see their own reservations in the history. */
  async getDetail(actor: AuthUser, id: number): Promise<EquipmentDetailDTO> {
    const item = await this.equipment.findById(pool, id);
    if (!item) throw new NotFoundError('Equipment not found');
    const reservationRows = await this.reservations.listForEquipment(pool, id, actor.role === 'student' ? actor.id : undefined);
    const ticketRows = await this.tickets.listForEquipment(pool, id);
    return {
      ...toEquipmentDTO(item),
      reservations: reservationRows.map((row) => toReservationDTO(row)),
      tickets: ticketRows.map(toFaultTicketDTO),
    };
  }

  async create(actor: AuthUser, input: CreateEquipmentInput): Promise<EquipmentDTO> {
    try {
      return await withTransaction(async (tx) => {
        const created = await this.equipment.insert(tx, input);
        await this.bus.publish(
          { type: 'EquipmentCreated', actorId: actor.id, entity: 'equipment', entityId: created.id, toStatus: created.status, details: { assetCode: created.asset_code } },
          tx,
        );
        return toEquipmentDTO(created);
      });
    } catch (error) {
      throw this.translateDuplicate(error);
    }
  }

  async update(actor: AuthUser, id: number, input: UpdateEquipmentInput): Promise<EquipmentDTO> {
    try {
      return await withTransaction(async (tx) => {
        const current = await this.equipment.findByIdForUpdate(tx, id);
        if (!current) throw new NotFoundError('Equipment not found');
        const updated = await this.equipment.update(tx, id, input);
        await this.bus.publish(
          { type: 'EquipmentUpdated', actorId: actor.id, entity: 'equipment', entityId: id, details: { changedFields: Object.keys(input) } },
          tx,
        );
        return toEquipmentDTO(updated);
      });
    } catch (error) {
      throw this.translateDuplicate(error);
    }
  }

  /** Retiring is only allowed while the item is idle on the shelf. */
  async retire(actor: AuthUser, id: number): Promise<EquipmentDTO> {
    return withTransaction(async (tx) => {
      const current = await this.equipment.findByIdForUpdate(tx, id);
      if (!current) throw new NotFoundError('Equipment not found');
      if (current.status !== 'available') {
        throw new ConflictError(`Only available equipment can be retired (current status: ${current.status.replace('_', ' ')})`);
      }
      const retired = await this.equipment.setStatus(tx, id, 'retired');
      await this.bus.publish(
        { type: 'EquipmentRetired', actorId: actor.id, entity: 'equipment', entityId: id, fromStatus: 'available', toStatus: 'retired' },
        tx,
      );
      return toEquipmentDTO(retired);
    });
  }

  private translateDuplicate(error: unknown): unknown {
    return isUniqueViolation(error) ? new ConflictError('An equipment item with this asset code already exists') : error;
  }
}
