import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { ProjectService } from '@/server/services/project.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { ProjectSchema } from '@/server/validators/productivity.validator';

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
    const data = ProjectSchema.parse(body);
    const service = new ProjectService();
    const project = await service.create(user.id, data);
    return NextResponse.json(successResponse(project, 'Project created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
