import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { CommunicationAnalyticsService } from '@/server/services/communication-analytics.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
