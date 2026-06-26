import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TaskLabelService } from '@/server/user/tasks/TaskLabelService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TaskLabelUpdateSchema } from '@/server/user/tasks/ProductivityValidator';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TaskLabelUpdateSchema.parse(body);
    const service = new TaskLabelService();
    const label = await service.update(id, user.id, data);
    if (!label) throw new NotFoundError('Label not found');
    return NextResponse.json(successResponse(label, 'Label updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TaskLabelService();
    const label = await service.delete(id, user.id);
    if (!label) throw new NotFoundError('Label not found');
    return NextResponse.json(successResponse(label, 'Label deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
