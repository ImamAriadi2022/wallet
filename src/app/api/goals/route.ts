import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { GoalService } from '@/server/services/goal.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { GoalSchema } from '@/server/validators/productivity.validator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new GoalService();
    const goals = await service.getAll(user.id);
    return NextResponse.json(successResponse(goals, 'Goals retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = GoalSchema.parse(body);
    const service = new GoalService();
    const goal = await service.create(user.id, data);
    return NextResponse.json(successResponse(goal, 'Goal created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
