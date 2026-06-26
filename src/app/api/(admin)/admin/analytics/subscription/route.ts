import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { SubscriptionAnalyticsService } from '@/server/admin/analytics/SubscriptionAnalyticsService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new SubscriptionAnalyticsService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const searchParams = req.nextUrl.searchParams;
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined;
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined;
    const days = searchParams.get('days') ? parseInt(searchParams.get('days')!) : undefined;

    const subscription = await service.getSubscription(startDate, endDate);
    let revenueTrend = undefined;
    if (days) {
      revenueTrend = await service.getRevenueTrend(days);
    }
    return NextResponse.json(successResponse({ subscription, revenueTrend }));
  } catch (error) {
    return handleError(error);
  }
}
