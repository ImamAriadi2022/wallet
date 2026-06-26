import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TaskLabelService } from '@/server/user/tasks/TaskLabelService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TaskLabelSchema } from '@/server/user/tasks/ProductivityValidator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new TaskLabelService();
    const labels = await service.getAll(user.id);
    return NextResponse.json(successResponse(labels, 'Labels retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = TaskLabelSchema.parse(body);
    const service = new TaskLabelService();
    const label = await service.create(user.id, data);
    return NextResponse.json(successResponse(label, 'Label created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
