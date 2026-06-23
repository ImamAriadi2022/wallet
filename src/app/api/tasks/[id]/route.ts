import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TaskService } from '@/server/services/task.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TaskUpdateSchema } from '@/server/validators/productivity.validator';
import { NotFoundError } from '@/server/errors/app-error';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TaskService();
    const task = await service.getById(id, user.id);
    if (!task) throw new NotFoundError('Task not found');
    return NextResponse.json(successResponse(task, 'Task retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TaskUpdateSchema.parse(body);
    const service = new TaskService();
    const task = await service.update(id, user.id, data);
    if (!task) throw new NotFoundError('Task not found');
    return NextResponse.json(successResponse(task, 'Task updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TaskService();
    const task = await service.delete(id, user.id);
    if (!task) throw new NotFoundError('Task not found');
    return NextResponse.json(successResponse(task, 'Task deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
