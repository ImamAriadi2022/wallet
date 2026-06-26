import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TeamService } from '@/server/user/teams/TeamService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TeamMemberUpdateSchema } from '@/server/user/teams/CollaborationValidator';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string; memberId: string }> }) {
  try {
    const user = await authGuard(req);
    const { id, memberId } = await params;
    const body = await req.json();
    const data = TeamMemberUpdateSchema.parse(body);
    const service = new TeamService();
    const member = await service.updateMember(id, memberId, user.id, data);
    if (!member) return NextResponse.json({ success: false, message: 'Member not found' }, { status: 404 });
    return NextResponse.json(successResponse(member, 'Member role updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string; memberId: string }> }) {
  try {
    const user = await authGuard(req);
    const { id, memberId } = await params;
    const service = new TeamService();
    const result = await service.removeMember(id, memberId, user.id);
    return NextResponse.json(successResponse(result, 'Member removed successfully'));
  } catch (error) {
    return handleError(error);
  }
}
