import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { RetentionAnalyticsService } from '@/server/admin/analytics/RetentionAnalyticsService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new RetentionAnalyticsService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const [retention, featureRetention] = await Promise.all([
      service.getRetention(),
      service.getFeatureRetention(),
    ]);
    return NextResponse.json(successResponse({ retention, featureRetention }));
  } catch (error) {
    return handleError(error);
  }
}
