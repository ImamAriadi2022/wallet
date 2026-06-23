import { NextRequest, NextResponse } from 'next/server';
import { RegisterInputSchema } from '@/server/validators/auth.validator';
import { AuthService } from '@/server/services/auth.service';
import { rateLimitGuard } from '@/server/guards/rate-limit.guard';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
