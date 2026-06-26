import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { AIExecutionService } from '@/server/shared/lib/AIExecutionService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { AIExecutionSchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = AIExecutionSchema.parse(body);
    const service = new AIExecutionService();
    const result = await service.execute(user.id, data.feature, data.input);
    return NextResponse.json(successResponse(result, 'AI execution completed successfully'));
  } catch (error) {
    return handleError(error);
  }
}
