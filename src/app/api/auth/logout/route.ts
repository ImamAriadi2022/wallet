import { NextRequest, NextResponse } from 'next/server';
import { RefreshInputSchema } from '@/server/shared/auth/AuthValidator';
import { AuthService } from '@/server/shared/auth/AuthService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { refreshToken } = RefreshInputSchema.parse(body);
    const sessionId = body.sessionId;

    const authService = new AuthService();
    const result = await authService.logout(refreshToken, sessionId);

    return NextResponse.json(successResponse(result, 'Logged out successfully'));
  } catch (error) {
    return handleError(error);
  }
}
