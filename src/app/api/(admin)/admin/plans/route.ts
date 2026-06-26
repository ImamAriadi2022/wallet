import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { PlanService } from '@/server/admin/settings/PlanService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { PlanSchema } from '@/server/shared/validators/AISubscriptionValidator';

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
