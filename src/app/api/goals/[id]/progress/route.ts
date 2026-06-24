import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { GoalService } from '@/server/services/goal.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { z } from 'zod';
import { NotFoundError } from '@/server/errors/app-error';

const ProgressSchema = z.object({
  amount: z.number().min(0, 'Amount must be non-negative'),
});

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { amount } = ProgressSchema.parse(body);
    const service = new GoalService();
    const goal = await service.updateProgress(id, user.id, amount);
    if (!goal) throw new NotFoundError('Goal not found');
    return NextResponse.json(successResponse(goal, 'Goal progress updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
