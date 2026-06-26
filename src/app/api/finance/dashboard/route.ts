import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { FinanceSummaryService } from '@/server/user/finance/FinanceSummaryService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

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
