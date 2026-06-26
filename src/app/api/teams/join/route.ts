import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TeamService } from '@/server/user/teams/TeamService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TeamJoinSchema } from '@/server/user/teams/CollaborationValidator';

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const { inviteCode } = TeamJoinSchema.parse(body);
    const service = new TeamService();
    const member = await service.join(user.id, inviteCode);
    return NextResponse.json(successResponse(member, 'Joined team successfully'), { status: 200 });
  } catch (error) {
    return handleError(error);
  }
}
