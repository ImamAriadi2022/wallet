import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TeamService } from '@/server/user/teams/TeamService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TeamSchema } from '@/server/user/teams/CollaborationValidator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new TeamService();
    const teams = await service.getAll(user.id);
    return NextResponse.json(successResponse(teams, 'Teams retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = TeamSchema.parse(body);
    const service = new TeamService();
    const team = await service.create(user.id, data);
    return NextResponse.json(successResponse(team, 'Team created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
