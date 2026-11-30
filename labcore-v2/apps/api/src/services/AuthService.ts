import bcrypt from 'bcryptjs';
import type { UserDTO } from '@labcore/shared';
import { pool } from '../db/pool.js';
import { UnauthenticatedError } from '../errors.js';
import { toUserDTO } from '../mappers.js';
import type { UserRepository } from '../repositories/UserRepository.js';

const INVALID_CREDENTIALS = 'Invalid e-mail or password';
// Compared against when the e-mail is unknown so response time does not reveal which e-mails exist.
const DUMMY_HASH = bcrypt.hashSync('labcore-dummy-password', 12);

/** Verifies credentials; always answers with the same generic message so accounts cannot be enumerated. */
export class AuthService {
  constructor(private readonly users: UserRepository) {}

  async login(email: string, password: string): Promise<UserDTO> {
    const user = await this.users.findByEmail(pool, email);
    const passwordOk = await bcrypt.compare(password, user?.password_hash ?? DUMMY_HASH);
    if (!user || !passwordOk || !user.is_active) {
      throw new UnauthenticatedError(INVALID_CREDENTIALS);
    }
    return toUserDTO(user);
  }
}
