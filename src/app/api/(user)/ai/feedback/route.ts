import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { AIFeedbackService } from '@/server/shared/lib/AIFeedbackService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { AIFeedbackSchema } from '@/server/shared/validators/AISubscriptionValidator';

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
