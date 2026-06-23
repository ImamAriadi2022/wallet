import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { FeedbackService } from '@/server/services/feedback.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { FeedbackSchema } from '@/server/validators/collaboration.validator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const isAdmin = user.roles.includes('ADMIN');
    const service = new FeedbackService();
    if (isAdmin) {
      return NextResponse.json(successResponse(await service.getAllAdmin(), 'Feedback list retrieved'));
    }
    const feedback = await service.getAll(user.id);
    return NextResponse.json(successResponse(feedback, 'Feedback retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = FeedbackSchema.parse(body);
    const service = new FeedbackService();
    const feedback = await service.create(user.id, data);
    return NextResponse.json(successResponse(feedback, 'Feedback submitted successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
