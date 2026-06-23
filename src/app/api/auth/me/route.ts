import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { UserRepository } from '@/server/repositories/user.repository';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { NotFoundError } from '@/server/errors/app-error';

export async function GET(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);

    const userRepo = new UserRepository();
    const user = await userRepo.findById(authenticatedUser.id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Remove password hash before returning profile payload
    const { passwordHash, pinHash, ...safeUser } = user as any;
    safeUser.roles = authenticatedUser.roles;
    safeUser.permissions = authenticatedUser.permissions;

    return NextResponse.json(successResponse(safeUser, 'Current user retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
