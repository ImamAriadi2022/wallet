import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { DashboardAlertService } from '@/server/services/dashboard-alert.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
