import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TeamService } from '@/server/user/teams/TeamService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';
import { z } from 'zod';

const MemberInviteSchema = z.object({
  name: z.string().min(1),
  role: z.enum(['Admin', 'Member', 'Viewer']),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { name, role } = MemberInviteSchema.parse(body);

    const targetUser = await prisma.user.findFirst({
      where: {
        OR: [
          { username: name },
          { email: name },
          { name: name }
        ]
      }
    });

    if (!targetUser) {
      return NextResponse.json({ success: false, message: `User '${name}' not found` }, { status: 404 });
    }

    const team = await prisma.team.findUnique({ where: { id } });
    if (!team) {
      return NextResponse.json({ success: false, message: 'Tim tidak ditemukan.' }, { status: 404 });
    }

    const existingMember = await prisma.teamMember.findFirst({
      where: { teamId: id, userId: targetUser.id }
    });
    if (existingMember) {
      return NextResponse.json({ success: false, message: `${targetUser.name || targetUser.username} sudah bergabung di tim ini.` }, { status: 400 });
    }

    const inviter = await prisma.user.findUnique({
      where: { id: user.id },
      select: { name: true, username: true }
    });
    const inviterName = inviter?.name || inviter?.username || 'Seseorang';
    const roleUpper = role.toUpperCase();
    const message = `${inviterName} mengundang Anda bergabung dengan tim '${team.name}' sebagai ${role}.`;

    await prisma.notification.create({
      data: {
        userId: targetUser.id,
        title: 'Undangan Tim',
        message,
        category: 'TEAM',
        type: 'INVITATION',
        priority: 'HIGH',
        metadata: JSON.stringify({
          teamId: id,
          teamName: team.name,
          role: roleUpper,
          inviterName
        })
      }
    });

    return NextResponse.json(successResponse(null, `Undangan tim berhasil dikirim ke ${targetUser.name || targetUser.username}. Menunggu konfirmasi.`));
  } catch (error) {
    return handleError(error);
  }
}
