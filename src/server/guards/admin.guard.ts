import { ForbiddenError } from '../errors/app-error';

const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN'];

export function adminGuard(user: { roles: string[] }) {
  if (!user.roles.some(r => ADMIN_ROLES.includes(r))) {
    throw new ForbiddenError('Admin privileges required');
  }
}

export function superAdminGuard(user: { roles: string[] }) {
  if (!user.roles.includes('SUPER_ADMIN')) {
    throw new ForbiddenError('Super admin privileges required');
  }
}
