import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { AuthService } from '@/server/shared/auth/AuthService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const PinSchema = z.object({
  pin: z.string().regex(/^\d{4}$/, 'PIN must be exactly 4 digits'),
});

export async function PUT(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const { pin } = PinSchema.parse(body);
    const authService = new AuthService();
    const result = await authService.setupPin(user.id, pin);
    return NextResponse.json(successResponse(result, 'PIN updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
