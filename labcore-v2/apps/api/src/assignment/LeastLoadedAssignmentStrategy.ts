import type { UserRepository } from '../repositories/UserRepository.js';
import type { Queryable } from '../db/pool.js';
import type { AssignmentStrategy } from './AssignmentStrategy.js';

/** Strategy pattern (concrete strategy): the active technician with the fewest open + in-progress tickets; ties go to the lowest id. */
export class LeastLoadedAssignmentStrategy implements AssignmentStrategy {
  constructor(private readonly users: UserRepository) {}

  pickTechnician(db: Queryable): Promise<number | null> {
    return this.users.findLeastLoadedTechnicianId(db);
  }
}
