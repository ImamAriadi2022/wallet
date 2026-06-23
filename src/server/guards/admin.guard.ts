import { ForbiddenError } from '../errors/app-error';

/**
 * Placeholder guard to assert that user has administrative permissions.
 */
export function adminGuard(user: { role: string }) {
  if (user.role !== 'ADMIN') {
    throw new ForbiddenError('Admin privileges required');
  }
}
