import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import prisma from '@/server/shared/database/Prisma';
import { StorageService } from '@/server/shared/lib/StorageService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
    }

    // Read previous avatar path before overwriting
    const currentProfile = await prisma.profile.findUnique({
      where: { userId: user.id },
      select: { avatar: true },
    });

    const uploaded = await StorageService.uploadFile({
      folder: 'avatars',
      userId: user.id,
      file,
    });

    // Save canonical private storage path in DB; return a fresh signed URL to the client
    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { avatar: uploaded.path },
      }),
      prisma.profile.update({
        where: { userId: user.id },
        data: { avatar: uploaded.path },
      }),
    ]);

    if (currentProfile?.avatar && StorageService.isPrivateStoragePath(currentProfile.avatar)) {
      await StorageService.deleteFile(currentProfile.avatar);
    }

    return NextResponse.json(
      successResponse(
        { avatar: uploaded.signedUrl, path: uploaded.path },
        'Profile picture uploaded successfully'
      )
    );
  } catch (error) {
    return handleError(error);
  }
}
