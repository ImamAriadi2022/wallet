import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { CommunicationAnalyticsService } from '@/server/admin/analytics/CommunicationAnalyticsService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new CommunicationAnalyticsService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const result = await service.getAnalytics();
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
