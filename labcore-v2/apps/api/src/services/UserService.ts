import bcrypt from 'bcryptjs';
import type { CreateUserInput, Role, UpdateUserInput, UserDTO } from '@labcore/shared';
import { pool, withTransaction } from '../db/pool.js';
import { isUniqueViolation } from '../db/pgErrors.js';
import type { DomainEventBus } from '../domain/events.js';
import { ConflictError, NotFoundError, ValidationError } from '../errors.js';
import { toUserDTO } from '../mappers.js';
import type { UserRepository } from '../repositories/UserRepository.js';
import type { AuthUser } from '../types.js';

export const BCRYPT_COST = 12;

/** Administrator use cases: list, create, change role and (de)activate users. */
export class UserService {
  constructor(
    private readonly users: UserRepository,
    private readonly bus: DomainEventBus,
  ) {}

  async list(role?: Role): Promise<UserDTO[]> {
    return (await this.users.list(pool, role)).map(toUserDTO);
  }

  async create(actor: AuthUser, input: CreateUserInput): Promise<UserDTO> {
    const passwordHash = await bcrypt.hash(input.password, BCRYPT_COST);
    try {
      return await withTransaction(async (tx) => {
        const created = await this.users.insert(tx, {
          fullName: input.fullName,
          email: input.email,
          passwordHash,
          role: input.role,
          studentNo: input.studentNo,
        });
        await this.bus.publish(
          { type: 'UserCreated', actorId: actor.id, entity: 'user', entityId: created.id, details: { email: created.email, role: created.role } },
          tx,
        );
        return toUserDTO(created);
      });
    } catch (error) {
      if (isUniqueViolation(error)) throw new ConflictError('A user with this e-mail or student number already exists');
      throw error;
    }
  }

  async update(actor: AuthUser, id: number, input: UpdateUserInput): Promise<UserDTO> {
    if (input.role === undefined && input.isActive === undefined) {
      throw new ValidationError('Nothing to update', { formErrors: ['Provide role and/or isActive'], fieldErrors: {} });
    }
    return withTransaction(async (tx) => {
      const current = await this.users.findById(tx, id);
      if (!current) throw new NotFoundError('User not found');
      if (id === actor.id && (input.isActive === false || (input.role !== undefined && input.role !== current.role))) {
        throw new ConflictError('You cannot deactivate or change the role of your own account');
      }
      const updated = await this.users.update(tx, id, input);
      await this.bus.publish(
        {
          type: 'UserUpdated',
          actorId: actor.id,
          entity: 'user',
          entityId: id,
          details: { role: { from: current.role, to: updated.role }, isActive: { from: current.is_active, to: updated.is_active } },
        },
        tx,
      );
      return toUserDTO(updated);
    });
  }
}
