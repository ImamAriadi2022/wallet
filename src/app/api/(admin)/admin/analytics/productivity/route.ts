import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { ProductivityAnalyticsService } from '@/server/admin/analytics/ProductivityAnalyticsService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new ProductivityAnalyticsService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const searchParams = req.nextUrl.searchParams;
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined;
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined;
    const days = searchParams.get('days') ? parseInt(searchParams.get('days')!) : undefined;

    const productivity = await service.getProductivity(startDate, endDate);
    let taskTrend = undefined;
    let goalTrend = undefined;
    if (days) {
      [taskTrend, goalTrend] = await Promise.all([
        service.getTaskTrend(days),
        service.getGoalTrend(days),
      ]);
    }
    return NextResponse.json(successResponse({ productivity, taskTrend, goalTrend }));
  } catch (error) {
    return handleError(error);
  }
}
