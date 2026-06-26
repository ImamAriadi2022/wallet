import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { FinanceAnalyticsService } from '@/server/admin/analytics/FinanceAnalyticsService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new FinanceAnalyticsService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const searchParams = req.nextUrl.searchParams;
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined;
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined;
    const days = searchParams.get('days') ? parseInt(searchParams.get('days')!) : undefined;

    const finance = await service.getFinance(startDate, endDate);
    let savingsTrend = undefined;
    if (days) {
      savingsTrend = await service.getSavingsTrend(days);
    }
    return NextResponse.json(successResponse({ finance, savingsTrend }));
  } catch (error) {
    return handleError(error);
  }
}
