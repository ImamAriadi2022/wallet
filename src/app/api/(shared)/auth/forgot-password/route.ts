import { NextRequest, NextResponse } from 'next/server';
import { ForgotPasswordInputSchema } from '@/server/shared/auth/AuthValidator';
import { AuthService } from '@/server/shared/auth/AuthService';
import { rateLimitGuard } from '@/server/shared/middlewares/RateLimitGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function POST(req: NextRequest) {
  try {
    await rateLimitGuard('FORGOT_PASSWORD', req.headers.get('x-forwarded-for') || '127.0.0.1');
    const body = await req.json();
    const { email } = ForgotPasswordInputSchema.parse(body);

    const authService = new AuthService();
    const result = await authService.forgotPassword(email);

    return NextResponse.json(successResponse(result, result.message));
  } catch (error) {
    return handleError(error);
  }
}
