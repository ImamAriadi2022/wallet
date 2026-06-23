import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { GoalService } from '@/server/services/goal.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { GoalUpdateSchema } from '@/server/validators/productivity.validator';
import { NotFoundError } from '@/server/errors/app-error';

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
    const data = GoalUpdateSchema.parse(body);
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
