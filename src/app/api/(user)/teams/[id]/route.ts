import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TeamService } from '@/server/user/teams/TeamService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TeamUpdateSchema } from '@/server/user/teams/CollaborationValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TeamService();
    const team = await service.getById(id, user.id);
    if (!team) return NextResponse.json({ success: false, message: 'Team not found' }, { status: 404 });
    return NextResponse.json(successResponse(team, 'Team retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TeamUpdateSchema.parse(body);
    const service = new TeamService();
    const team = await service.update(id, user.id, data);
    if (!team) return NextResponse.json({ success: false, message: 'Team not found' }, { status: 404 });
    return NextResponse.json(successResponse(team, 'Team updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TeamService();
    const team = await service.delete(id, user.id);
    if (!team) return NextResponse.json({ success: false, message: 'Team not found' }, { status: 404 });
    return NextResponse.json(successResponse(team, 'Team deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
