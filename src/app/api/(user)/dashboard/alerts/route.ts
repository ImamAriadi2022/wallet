import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { DashboardAlertService } from '@/server/user/profile/DashboardAlertService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const alertService = new DashboardAlertService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const alerts = await alertService.getAlerts(user.id);
    return NextResponse.json(successResponse(alerts));
  } catch (error) {
    return handleError(error);
  }
}
