import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TeamService } from '@/server/services/team.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TeamJoinSchema } from '@/server/validators/collaboration.validator';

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
