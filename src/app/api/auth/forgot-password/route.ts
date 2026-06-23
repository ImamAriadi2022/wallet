import { NextRequest, NextResponse } from 'next/server';
import { ForgotPasswordInputSchema } from '@/server/validators/auth.validator';
import { AuthService } from '@/server/services/auth.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { email } = ForgotPasswordInputSchema.parse(body);

    const authService = new AuthService();
    const result = await authService.forgotPassword(email);

    return NextResponse.json(successResponse(result, result.message));
  } catch (error) {
    return handleError(error);
  }
}
