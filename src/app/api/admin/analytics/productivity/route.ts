import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { ProductivityAnalyticsService } from '@/server/services/productivity-analytics.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
