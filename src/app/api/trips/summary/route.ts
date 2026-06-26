import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TravelSummaryService } from '@/server/user/travel/TravelSummaryService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new TravelSummaryService();
    const summary = await service.getSummary(user.id);
    return NextResponse.json(successResponse(summary, 'Travel summary retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
