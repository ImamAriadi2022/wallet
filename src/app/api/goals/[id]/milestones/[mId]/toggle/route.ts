import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { GoalMilestoneService } from '@/server/services/goal-milestone.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { NotFoundError } from '@/server/errors/app-error';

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
