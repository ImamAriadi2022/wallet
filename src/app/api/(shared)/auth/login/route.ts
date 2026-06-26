import { NextRequest, NextResponse } from 'next/server';
import { LoginInputSchema } from '@/server/shared/auth/AuthValidator';
import { AuthService } from '@/server/shared/auth/AuthService';
import { rateLimitGuard } from '@/server/shared/middlewares/RateLimitGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function POST(req: NextRequest) {
  try {
    await rateLimitGuard('LOGIN', req.headers.get('x-forwarded-for') || '127.0.0.1');
    const body = await req.json();
    const validatedInput = LoginInputSchema.parse(body);

    const ip = req.headers.get('x-forwarded-for') || '127.0.0.1';
    const userAgent = req.headers.get('user-agent') || 'Unknown';

    const authService = new AuthService();
    const result = await authService.login(validatedInput, ip, userAgent);

    return NextResponse.json(successResponse(result, 'User logged in successfully'));
  } catch (error) {
    return handleError(error);
  }
}
