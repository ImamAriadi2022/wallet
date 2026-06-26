import { NextRequest, NextResponse } from 'next/server';
import { RegisterInputSchema } from '@/server/shared/auth/AuthValidator';
import { AuthService } from '@/server/shared/auth/AuthService';
import { rateLimitGuard } from '@/server/shared/middlewares/RateLimitGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function POST(req: NextRequest) {
  try {
    await rateLimitGuard('REGISTER', req.headers.get('x-forwarded-for') || '127.0.0.1');
    const body = await req.json();
    const validatedInput = RegisterInputSchema.parse(body);

    const authService = new AuthService();
    const result = await authService.register(validatedInput);

    return NextResponse.json(successResponse(result, 'User registered successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
