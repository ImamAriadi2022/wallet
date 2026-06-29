import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { ChangePasswordInputSchema } from '@/server/shared/auth/AuthValidator';
import { AuthService } from '@/server/shared/auth/AuthService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function PUT(req: NextRequest) {
  try {
    const authenticatedUser = await authGuard(req);
    const body = await req.json();
    const { currentPassword, newPassword } = ChangePasswordInputSchema.parse(body);

    const authService = new AuthService();
    const result = await authService.changePassword(authenticatedUser.id, currentPassword, newPassword);

    return NextResponse.json(successResponse(result, 'Password changed successfully'));
  } catch (error) {
    return handleError(error);
  }
}
