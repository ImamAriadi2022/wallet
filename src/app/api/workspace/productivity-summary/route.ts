import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { ProductivitySummaryService } from '@/server/services/productivity-summary.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new ProductivitySummaryService();
    const summary = await service.getSummary(user.id);
    return NextResponse.json(successResponse(summary, 'Productivity summary retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
