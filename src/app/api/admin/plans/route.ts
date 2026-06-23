import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { PlanService } from '@/server/services/plan.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { PlanSchema } from '@/server/validators/ai-subscription.validator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const service = new PlanService();
    const plans = await service.getAll();
    return NextResponse.json(successResponse(plans, 'Plans retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const data = PlanSchema.parse(body);
    const service = new PlanService();
    const plan = await service.create(data);
    return NextResponse.json(successResponse(plan, 'Plan created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
