import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SurveyService } from '@/server/admin/campaigns/SurveyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { SurveyRespondSchema } from '@/server/user/teams/CollaborationValidator';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { answers } = SurveyRespondSchema.parse(body);
    const service = new SurveyService();
    const responses = await service.respond(id, user.id, answers);
    return NextResponse.json(successResponse(responses, 'Survey response submitted successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
