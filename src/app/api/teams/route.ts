import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TeamService } from '@/server/services/team.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TeamSchema } from '@/server/validators/collaboration.validator';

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
