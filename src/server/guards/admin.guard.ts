import { ForbiddenError } from '../errors/app-error';

/**
 * Asserts that the authenticated user possesses administrative roles.
 */
export function adminGuard(user: { roles: string[] }) {
  if (!user.roles.includes('ADMIN')) {
    throw new ForbiddenError('Admin privileges required');
  }
}
