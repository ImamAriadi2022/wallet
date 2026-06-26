import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { FeedbackService } from '@/server/admin/campaigns/FeedbackService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { FeedbackSchema } from '@/server/user/teams/CollaborationValidator';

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
