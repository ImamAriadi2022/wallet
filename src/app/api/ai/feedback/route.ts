import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { AIFeedbackService } from '@/server/services/ai-feedback.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { AIFeedbackSchema } from '@/server/validators/ai-subscription.validator';

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const parsed = AIFeedbackSchema.parse(body);
    const service = new AIFeedbackService();
    const feedback = await service.create({ ...parsed, userId: user.id });
    return NextResponse.json(successResponse(feedback, 'Feedback saved successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
