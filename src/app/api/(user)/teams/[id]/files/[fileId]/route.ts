import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';
import { TeamService } from '@/server/user/teams/TeamService';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string; fileId: string }> }) {
  try {
    const user = await authGuard(req);
    const { id, fileId } = await params;

    const team = await prisma.team.findUnique({
      where: { id },
      include: { members: true }
    });

    if (!team) {
      return NextResponse.json({ success: false, message: 'Tim tidak ditemukan' }, { status: 404 });
    }

    const isOwner = team.ownerId === user.id;
    const member = team.members.find(m => m.userId === user.id);
    const canDownload = isOwner || (member && member.role !== 'VIEWER');
    if (!canDownload) {
      return NextResponse.json({ success: false, message: 'Viewer tidak dapat mengunduh file' }, { status: 403 });
    }

    const file = await prisma.teamFile.findUnique({ where: { id: fileId } });
    if (!file) {
      return NextResponse.json({ success: false, message: 'File tidak ditemukan' }, { status: 404 });
    }

    return NextResponse.json(successResponse({ id: file.id, name: file.name, size: file.size }, 'Akses download diizinkan'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string; fileId: string }> }) {
  try {
    const user = await authGuard(req);
    const { id, fileId } = await params;

    const team = await prisma.team.findUnique({
      where: { id },
      include: { members: true }
    });

    if (!team) {
      return NextResponse.json({ success: false, message: 'Tim tidak ditemukan' }, { status: 404 });
    }

    const isTeamOwner = team.ownerId === user.id;

    const file = await prisma.teamFile.findUnique({ where: { id: fileId } });
    if (!file) {
      return NextResponse.json({ success: false, message: 'File tidak ditemukan' }, { status: 404 });
    }

    // Only file uploader or team owner can delete
    const canDelete = isTeamOwner || file.userId === user.id;
    if (!canDelete) {
      return NextResponse.json({ success: false, message: 'Hanya pengunggah atau owner tim yang dapat menghapus file' }, { status: 403 });
    }

    await prisma.teamFile.delete({ where: { id: fileId } });

    const service = new TeamService();
    const updatedTeam = await service.getById(id, user.id);
    return NextResponse.json(successResponse(updatedTeam, 'File berhasil dihapus'));
  } catch (error) {
    return handleError(error);
  }
}
