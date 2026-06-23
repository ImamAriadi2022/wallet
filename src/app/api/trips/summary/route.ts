import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TravelSummaryService } from '@/server/services/travel-summary.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
