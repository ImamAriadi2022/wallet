import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';
import { TeamService } from '@/server/user/teams/TeamService';
import { z } from 'zod';

const MAX_TEAM_STORAGE_BYTES = 15 * 1024 * 1024; // 15 MB

/** Parse formatted size strings like "1.5 MB", "500 KB", "200 Bytes" into bytes */
function parseSizeStringToBytes(size: string): number {
  const match = size.match(/^([\d.]+)\s*(Bytes|KB|MB|GB)$/i);
  if (!match) return 0;
  const value = parseFloat(match[1]);
  const unit = match[2].toUpperCase();
  const multipliers: Record<string, number> = {
    BYTES: 1,
    KB: 1024,
    MB: 1048576,
    GB: 1073741824,
  };
  return Math.round(value * (multipliers[unit] || 0));
}

const FileCreateSchema = z.object({
  name: z.string().min(1),
  size: z.string().min(1),
  sizeInBytes: z.number().int().positive().optional(),
});

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { name, size, sizeInBytes } = FileCreateSchema.parse(body);

    const team = await prisma.team.findUnique({
      where: { id },
      include: { members: true, files: true }
    });

    if (!team) {
      return NextResponse.json({ success: false, message: 'Tim tidak ditemukan' }, { status: 404 });
    }

    // Role check — only Owner/Admin/Member can upload
    const isOwner = team.ownerId === user.id;
    const member = team.members.find(m => m.userId === user.id);
    const canUpload = isOwner || (member && member.role !== 'VIEWER');
    if (!canUpload) {
      return NextResponse.json({ success: false, message: 'Hanya Owner, Admin, dan Member yang dapat mengunggah file' }, { status: 403 });
    }

    // 15 MB storage limit check
    const usedBytes = (team.files || []).reduce((total, f) => {
      return total + parseSizeStringToBytes(f.size);
    }, 0);

    const newFileBytes = sizeInBytes ?? parseSizeStringToBytes(size);

    if (usedBytes + newFileBytes > MAX_TEAM_STORAGE_BYTES) {
      const usedMB = (usedBytes / 1048576).toFixed(1);
      const remainingMB = ((MAX_TEAM_STORAGE_BYTES - usedBytes) / 1048576).toFixed(1);
      return NextResponse.json({
        success: false,
        message: `Penyimpanan tim sudah penuh (${usedMB} MB / 15 MB). Sisa kapasitas: ${remainingMB} MB.`,
        storageUsed: usedBytes,
        storageLimit: MAX_TEAM_STORAGE_BYTES,
      }, { status: 413 });
    }

    await prisma.teamFile.create({
      data: {
        teamId: id,
        userId: user.id,
        name,
        size,
      }
    });

    const service = new TeamService();
    const updatedTeam = await service.getById(id, user.id);
    return NextResponse.json(successResponse(updatedTeam, 'File berhasil dibagikan'));
  } catch (error) {
    return handleError(error);
  }
}
