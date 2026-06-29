import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { GoalMilestoneService } from '@/server/user/goals/GoalMilestoneService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { GoalMilestoneUpdateValidator } from '@/shared/validators/productivity/GoalMilestoneValidator';
import { NotFoundError } from '@/server/shared/errors/AppError';
import { AppError } from '@/server/shared/errors/AppError';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = GoalMilestoneUpdateValidator.parse(body);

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
