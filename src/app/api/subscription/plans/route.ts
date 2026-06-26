import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { PlanService } from '@/server/admin/settings/PlanService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    await authGuard(req);
    const service = new PlanService();
    const plans = await service.getActive();
    return NextResponse.json(successResponse(plans, 'Active plans retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
