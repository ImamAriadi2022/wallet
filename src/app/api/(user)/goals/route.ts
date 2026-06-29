import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { GoalService } from '@/server/user/goals/GoalService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { GoalValidator } from '@/shared/validators/productivity/GoalValidator';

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
    const data = GoalValidator.parse(body);
    const service = new GoalService();
    const goal = await service.create(user.id, data);
    return NextResponse.json(successResponse(goal, 'Goal created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
