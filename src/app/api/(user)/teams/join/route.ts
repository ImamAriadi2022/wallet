import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';
import { z } from 'zod';

const JoinTeamSchema = z.object({
  teamId: z.string().min(1),
  role: z.string().min(1),
  notificationId: z.string().min(1),
});

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const { teamId, role, notificationId } = JoinTeamSchema.parse(body);

    const team = await prisma.team.findUnique({
      where: { id: teamId }
    });
    if (!team || !team.isActive) {
      return NextResponse.json({ success: false, message: 'Tim tidak ditemukan atau sudah tidak aktif' }, { status: 404 });
    }

    const existing = await prisma.teamMember.findUnique({
      where: {
        teamId_userId: { teamId, userId: user.id }
      }
    });

    if (!existing) {
      await prisma.teamMember.create({
        data: {
          teamId,
          userId: user.id,
          role: role.toUpperCase(),
        }
      });
    }

    await prisma.notification.delete({
      where: { id: notificationId }
    });

    return NextResponse.json(successResponse(null, 'Berhasil bergabung dengan tim!'));
  } catch (error) {
    return handleError(error);
  }
}
