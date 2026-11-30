import type { Role } from '@labcore/shared';

/** The authenticated caller, reloaded from the database on every request. */
export interface AuthUser {
  id: number;
  role: Role;
  fullName: string;
  email: string;
}
