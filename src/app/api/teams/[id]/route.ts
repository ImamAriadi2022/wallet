import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TeamService } from '@/server/services/team.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TeamUpdateSchema } from '@/server/validators/collaboration.validator';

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
