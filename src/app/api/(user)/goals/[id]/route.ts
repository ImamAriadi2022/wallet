import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { GoalService } from '@/server/user/goals/GoalService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { GoalUpdateValidator } from '@/shared/validators/productivity/GoalValidator';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new GoalService();
    const goal = await service.getById(id, user.id);
    if (!goal) throw new NotFoundError('Goal not found');
    return NextResponse.json(successResponse(goal, 'Goal retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = GoalUpdateValidator.parse(body);
    const service = new GoalService();
    const goal = await service.update(id, user.id, data);
    if (!goal) throw new NotFoundError('Goal not found');
    return NextResponse.json(successResponse(goal, 'Goal updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new GoalService();
    const goal = await service.delete(id, user.id);
    if (!goal) throw new NotFoundError('Goal not found');
    return NextResponse.json(successResponse(goal, 'Goal deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
