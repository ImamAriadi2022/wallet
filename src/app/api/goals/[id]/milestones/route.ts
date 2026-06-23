import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { GoalMilestoneService } from '@/server/services/goal-milestone.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { GoalMilestoneSchema } from '@/server/validators/productivity.validator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new GoalMilestoneService();
    const milestones = await service.getAllByGoal(id, user.id);
    return NextResponse.json(successResponse(milestones, 'Milestones retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = GoalMilestoneSchema.parse(body);
    const service = new GoalMilestoneService();
    const milestone = await service.create(id, user.id, data);
    return NextResponse.json(successResponse(milestone, 'Milestone created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
