import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TeamService } from '@/server/services/team.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { z } from 'zod';

const AddMemberSchema = z.object({
  userId: z.string().uuid('Invalid user ID'),
  role: z.enum(['MEMBER', 'ADMIN', 'VIEWER']).default('MEMBER'),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = AddMemberSchema.parse(body);
    const service = new TeamService();
    const member = await service.addMember(id, user.id, data.userId, data.role);
    return NextResponse.json(successResponse(member, 'Member added successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
