import type { Queryable } from '../db/pool.js';

/** Strategy pattern (interface): interchangeable algorithm for choosing the technician of a new fault ticket. */
export interface AssignmentStrategy {
  /** Returns the chosen technician's user id, or null when no active technician exists. */
  pickTechnician(db: Queryable): Promise<number | null>;
}
