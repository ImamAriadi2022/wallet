import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SurveyService } from '@/server/admin/campaigns/SurveyService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    await authGuard(req);
    const service = new SurveyService();
    const surveys = await service.getActive();
    return NextResponse.json(successResponse(surveys, 'Active surveys retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
