import { NextRequest, NextResponse } from 'next/server';
import { RefreshInputSchema } from '@/server/shared/auth/AuthValidator';
import { AuthService } from '@/server/shared/auth/AuthService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { refreshToken } = RefreshInputSchema.parse(body);

    const authService = new AuthService();
    const result = await authService.refresh(refreshToken);

    return NextResponse.json(successResponse(result, 'Tokens refreshed successfully'));
  } catch (error) {
    return handleError(error);
  }
}
