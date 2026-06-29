import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { ProjectService } from '@/server/user/projects/ProjectService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { ProjectValidator } from '@/shared/validators/productivity/ProjectValidator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new ProjectService();
    const projects = await service.getAll(user.id);
    return NextResponse.json(successResponse(projects, 'Projects retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = ProjectValidator.parse(body);
    const service = new ProjectService();
    const project = await service.create(user.id, data);
    return NextResponse.json(successResponse(project, 'Project created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
