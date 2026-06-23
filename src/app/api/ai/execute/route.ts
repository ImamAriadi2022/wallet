import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { AIExecutionService } from '@/server/services/ai-execution.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { AIExecutionSchema } from '@/server/validators/ai-subscription.validator';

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
