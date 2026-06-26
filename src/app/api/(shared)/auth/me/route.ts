import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { UserRepository } from '@/server/shared/auth/UserRepository';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function GET(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);

    const userRepo = new UserRepository();
    const user = await userRepo.findById(authenticatedUser.id);

    if (!user) {
      throw new NotFoundError('User not found');
    }

    // Remove password hash before returning profile payload
    const { ...safeUser } = user as any;
    safeUser.roles = authenticatedUser.roles;
    safeUser.permissions = authenticatedUser.permissions;

    return NextResponse.json(successResponse(safeUser, 'Current user retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
