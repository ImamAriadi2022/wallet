import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { GoalMilestoneService } from '@/server/user/goals/GoalMilestoneService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string; mId: string }> }) {
  try {
    const user = await authGuard(req);
    const { id, mId } = await params;
    const service = new GoalMilestoneService();
    const milestone = await service.toggle(mId, id, user.id);
    if (!milestone) throw new NotFoundError('Milestone not found');
    return NextResponse.json(successResponse(milestone, 'Milestone toggled successfully'));
  } catch (error) {
    return handleError(error);
  }
}
