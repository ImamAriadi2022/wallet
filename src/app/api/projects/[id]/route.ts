import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { ProjectService } from '@/server/services/project.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { ProjectUpdateSchema } from '@/server/validators/productivity.validator';
import { NotFoundError } from '@/server/errors/app-error';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new ProjectService();
    const project = await service.getById(id, user.id);
    if (!project) throw new NotFoundError('Project not found');
    return NextResponse.json(successResponse(project, 'Project retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = ProjectUpdateSchema.parse(body);
    const service = new ProjectService();
    const project = await service.update(id, user.id, data);
    if (!project) throw new NotFoundError('Project not found');
    return NextResponse.json(successResponse(project, 'Project updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new ProjectService();
    const project = await service.delete(id, user.id);
    if (!project) throw new NotFoundError('Project not found');
    return NextResponse.json(successResponse(project, 'Project deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
