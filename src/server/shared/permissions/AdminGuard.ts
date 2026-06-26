import { ForbiddenError } from "@/server/shared/errors/AppError";

const ADMIN_ROLES = ['ADMIN', 'SUPER_ADMIN'];

export function adminGuard(user: { roles: string[] }) {
  if (!user.roles.some(r => ADMIN_ROLES.includes(r))) {
    throw new ForbiddenError('Admin privileges required');
  }
}
