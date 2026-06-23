import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { SurveyService } from '@/server/services/survey.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new SurveyService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const surveys = await service.getAll();
    return NextResponse.json(successResponse(surveys));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const survey = await service.create(body);
    return NextResponse.json(successResponse(survey, 'Survey created'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
