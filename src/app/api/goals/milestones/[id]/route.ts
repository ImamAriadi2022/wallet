import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { GoalMilestoneService } from '@/server/services/goal-milestone.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { GoalMilestoneUpdateSchema } from '@/server/validators/productivity.validator';
import { NotFoundError } from '@/server/errors/app-error';
import { AppError } from '@/server/errors/app-error';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = GoalMilestoneUpdateSchema.parse(body);

    const goalId = req.nextUrl.searchParams.get('goalId');
    if (!goalId) throw new AppError(400, 'goalId query parameter is required');

    const service = new GoalMilestoneService();
    const milestone = await service.update(id, goalId, user.id, data);
    if (!milestone) throw new NotFoundError('Milestone not found');
    return NextResponse.json(successResponse(milestone, 'Milestone updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;

    const goalId = req.nextUrl.searchParams.get('goalId');
    if (!goalId) throw new AppError(400, 'goalId query parameter is required');

    const service = new GoalMilestoneService();
    const milestone = await service.delete(id, goalId, user.id);
    if (!milestone) throw new NotFoundError('Milestone not found');
    return NextResponse.json(successResponse(milestone, 'Milestone deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
