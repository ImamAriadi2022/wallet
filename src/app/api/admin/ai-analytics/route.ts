import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { AdminAnalyticsService } from '@/server/admin/analytics/AdminAnalyticsService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const service = new AdminAnalyticsService();
    const analytics = await service.getAnalytics();
    return NextResponse.json(successResponse(analytics, 'Analytics retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
