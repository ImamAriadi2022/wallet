import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { SurveyService } from '@/server/admin/campaigns/SurveyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { SurveySchema } from '@/server/user/teams/CollaborationValidator';

export async function GET(req: NextRequest) {
  try {
    await authGuard(req);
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
