import { ForbiddenError } from '../errors/app-error';

/**
 * Placeholder guard to assert user possesses the specified access permission.
 */
export function permissionGuard(userPermissions: string[], requiredPermission: string) {
  if (!userPermissions.includes(requiredPermission)) {
    throw new ForbiddenError(`Missing required permission: ${requiredPermission}`);
  }
}
