import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import prisma from '@/server/shared/database/Prisma';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import fs from 'fs';
import path from 'path';

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const formData = await req.formData();
    const file = formData.get('file') as File;
    if (!file) {
      return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
    }

    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);

    // Create public/potoprofil folder if not exists
    const uploadDir = path.join(process.cwd(), 'public', 'potoprofil');
    if (!fs.existsSync(uploadDir)) {
      fs.mkdirSync(uploadDir, { recursive: true });
    }

    // Get current profile avatar from database to delete the old file
    const currentProfile = await prisma.profile.findUnique({
      where: { userId: user.id },
      select: { avatar: true }
    });

    if (currentProfile?.avatar && currentProfile.avatar.startsWith('/potoprofil/')) {
      const oldFilePath = path.join(process.cwd(), 'public', currentProfile.avatar);
      if (fs.existsSync(oldFilePath)) {
        try {
          fs.unlinkSync(oldFilePath);
        } catch (e) {
          console.error('Failed to delete old avatar file:', e);
        }
      }
    }

    // Generate unique filename
    const filename = `${user.id}_${Date.now()}.webp`;
    const filePath = path.join(uploadDir, filename);

    // Write file
    fs.writeFileSync(filePath, buffer);

    const relativePath = `/potoprofil/${filename}`;

    // Update avatar in both User and Profile tables
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { avatar: relativePath }
      }),
      prisma.profile.update({
        where: { userId: user.id },
        data: { avatar: relativePath }
      })
    ]);

    return NextResponse.json(successResponse({ avatar: relativePath }, 'Profile picture uploaded successfully'));
  } catch (error) {
    return handleError(error);
  }
}
