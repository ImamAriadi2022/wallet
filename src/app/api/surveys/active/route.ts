import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { SurveyService } from '@/server/services/survey.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new SurveyService();
    const surveys = await service.getActive();
    return NextResponse.json(successResponse(surveys, 'Active surveys retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
