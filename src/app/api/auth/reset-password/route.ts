import { NextRequest, NextResponse } from 'next/server';
import { ResetPasswordInputSchema } from '@/server/validators/auth.validator';
import { AuthService } from '@/server/services/auth.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
