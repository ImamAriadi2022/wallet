import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { PlanService } from '@/server/admin/settings/PlanService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { PlanUpdateSchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const service = new PlanService();
    const plan = await service.getById(id);
    if (!plan) return NextResponse.json({ success: false, message: 'Plan not found' }, { status: 404 });
    return NextResponse.json(successResponse(plan, 'Plan retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const body = await req.json();
    const data = PlanUpdateSchema.parse(body);
    const service = new PlanService();
    const plan = await service.update(id, data);
    if (!plan) return NextResponse.json({ success: false, message: 'Plan not found' }, { status: 404 });
    return NextResponse.json(successResponse(plan, 'Plan updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const service = new PlanService();
    const plan = await service.delete(id);
    if (!plan) return NextResponse.json({ success: false, message: 'Plan not found' }, { status: 404 });
    return NextResponse.json(successResponse(plan, 'Plan deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
