import { NextRequest, NextResponse } from 'next/server';
import { RefreshInputSchema } from '@/server/validators/auth.validator';
import { AuthService } from '@/server/services/auth.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
