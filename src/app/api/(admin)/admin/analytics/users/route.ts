import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { UserEngagementService } from '@/server/admin/analytics/UserEngagementService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new UserEngagementService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const searchParams = req.nextUrl.searchParams;
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined;
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined;
    const days = searchParams.get('days') ? parseInt(searchParams.get('days')!) : undefined;
    const trend = searchParams.get('trend') === 'true';

    const engagement = await service.getEngagement(startDate, endDate);
    let trendData = undefined;
    if (trend && days) {
      trendData = await service.getEngagementTrend(days);
    }
    return NextResponse.json(successResponse({ engagement, trend: trendData }));
  } catch (error) {
    return handleError(error);
  }
}
