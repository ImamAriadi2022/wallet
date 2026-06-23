import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { DashboardService } from '@/server/services/dashboard.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new DashboardService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const data = await service.getDashboard();
    return NextResponse.json(successResponse(data));
  } catch (error) {
    return handleError(error);
  }
}
