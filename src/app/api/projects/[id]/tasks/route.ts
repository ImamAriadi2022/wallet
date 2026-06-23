import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { ProjectService } from '@/server/services/project.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const { searchParams } = new URL(req.url);
    const filter = {
      status: searchParams.get('status') || undefined,
      priority: searchParams.get('priority') || undefined,
      q: searchParams.get('q') || undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 50,
    };
    const service = new ProjectService();
    const result = await service.getTasksByProject(id, user.id, filter);
    return NextResponse.json(successResponse(result.data, 'Project tasks retrieved successfully', result.meta));
  } catch (error) {
    return handleError(error);
  }
}
