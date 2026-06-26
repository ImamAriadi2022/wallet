import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TeamService } from '@/server/user/teams/TeamService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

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
