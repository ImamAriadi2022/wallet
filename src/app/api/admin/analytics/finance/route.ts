import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { FinanceAnalyticsService } from '@/server/services/finance-analytics.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
