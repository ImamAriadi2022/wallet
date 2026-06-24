import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { UserEngagementService } from '@/server/services/user-engagement.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
