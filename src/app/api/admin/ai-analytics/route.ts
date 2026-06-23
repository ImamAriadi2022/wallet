import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { AdminAnalyticsService } from '@/server/services/admin-analytics.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
