import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { PlanService } from '@/server/services/plan.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new PlanService();
    const plans = await service.getActive();
    return NextResponse.json(successResponse(plans, 'Active plans retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
