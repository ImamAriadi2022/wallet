import { NextRequest, NextResponse } from 'next/server';
import { ResetPasswordInputSchema } from '@/server/shared/auth/AuthValidator';
import { AuthService } from '@/server/shared/auth/AuthService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { token, password } = ResetPasswordInputSchema.parse(body);

    const authService = new AuthService();
    const result = await authService.resetPassword(token, password);

    return NextResponse.json(successResponse(result, 'Password has been reset successfully'));
  } catch (error) {
    return handleError(error);
  }
}
