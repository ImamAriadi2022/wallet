import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TaskService } from '@/server/services/task.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { z } from 'zod';
import { NotFoundError } from '@/server/errors/app-error';

const StatusSchema = z.object({
  status: z.enum(['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE', 'CANCELLED']),
});

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { status } = StatusSchema.parse(body);
    const service = new TaskService();
    const task = await service.updateStatus(id, user.id, status);
    if (!task) throw new NotFoundError('Task not found');
    return NextResponse.json(successResponse(task, 'Task status updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}
