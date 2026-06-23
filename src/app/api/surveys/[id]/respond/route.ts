import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { SurveyService } from '@/server/services/survey.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { SurveyRespondSchema } from '@/server/validators/collaboration.validator';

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
