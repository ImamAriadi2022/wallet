import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TeamService } from '@/server/services/team.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TeamService();
    const result = await service.leave(id, user.id);
    return NextResponse.json(successResponse(result, 'Left team successfully'));
  } catch (error) {
    return handleError(error);
  }
}
