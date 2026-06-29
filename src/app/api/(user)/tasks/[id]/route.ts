import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TaskService } from '@/server/user/tasks/TaskService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TaskUpdateValidator } from '@/shared/validators/productivity/TaskValidator';
import { NotFoundError } from '@/server/shared/errors/AppError';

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
    const data = TaskUpdateValidator.parse(body);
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
