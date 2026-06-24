import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TeamService } from '@/server/services/team.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string; userId: string }> }) {
  try {
    const user = await authGuard(req);
    const { id, userId } = await params;
    const service = new TeamService();
    const result = await service.removeMember(id, userId, user.id);
    return NextResponse.json(successResponse(result, 'Member removed successfully'));
  } catch (error) {
    return handleError(error);
  }
}
