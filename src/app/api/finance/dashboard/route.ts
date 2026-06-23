import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { FinanceSummaryService } from '@/server/services/finance-summary.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new FinanceSummaryService();
    const dashboard = await service.getDashboard(user.id);
    return NextResponse.json(successResponse(dashboard, 'Dashboard stats retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
