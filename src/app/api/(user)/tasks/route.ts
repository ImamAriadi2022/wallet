import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TaskService } from '@/server/user/tasks/TaskService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TaskValidator } from '@/shared/validators/productivity/TaskValidator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const { searchParams } = new URL(req.url);
    const filter = {
      status: searchParams.get('status') || undefined,
      priority: searchParams.get('priority') || undefined,
      projectId: searchParams.get('projectId') || undefined,
      labelId: searchParams.get('labelId') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      q: searchParams.get('q') || undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 10,
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };
    const service = new TaskService();
    const result = await service.getAll(user.id, filter);
    return NextResponse.json(successResponse(result.data, 'Tasks retrieved successfully', result.meta));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = TaskValidator.parse(body);
    const service = new TaskService();
    const task = await service.create(user.id, data);
    return NextResponse.json(successResponse(task, 'Task created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
