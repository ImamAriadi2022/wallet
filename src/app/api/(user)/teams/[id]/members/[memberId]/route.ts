import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TeamService } from '@/server/user/teams/TeamService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string; memberId: string }> }) {
  try {
    const user = await authGuard(req);
    const { id, memberId } = await params;

    const service = new TeamService();
    await service.removeMember(id, memberId, user.id);

    const updatedTeam = await service.getById(id, user.id);
    return NextResponse.json(successResponse(updatedTeam, 'Member removed successfully'));
  } catch (error) {
    return handleError(error);
  }
}
