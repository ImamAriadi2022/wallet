import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { SurveyService } from '@/server/services/survey.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { SurveySchema } from '@/server/validators/collaboration.validator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new SurveyService();
    const surveys = await service.getAll();
    return NextResponse.json(successResponse(surveys, 'Surveys retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const data = SurveySchema.parse(body);
    const service = new SurveyService();
    const survey = await service.create(data);
    return NextResponse.json(successResponse(survey, 'Survey created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
