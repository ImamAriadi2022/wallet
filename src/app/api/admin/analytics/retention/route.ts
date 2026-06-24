import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { RetentionAnalyticsService } from '@/server/services/retention-analytics.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
