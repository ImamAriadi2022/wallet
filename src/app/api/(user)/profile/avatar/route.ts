import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import prisma from '@/server/shared/database/Prisma';
import { getSupabaseAdmin, AVATAR_BUCKET } from '@/server/shared/lib/Supabase';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set(['image/webp', 'image/png', 'image/jpeg', 'image/jpg']);

function extractStoragePath(publicUrl: string): string | null {
  const marker = `/storage/v1/object/public/${AVATAR_BUCKET}/`;
  const idx = publicUrl.indexOf(marker);
  if (idx === -1) return null;
  return publicUrl.slice(idx + marker.length);
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const formData = await req.formData();
    const file = formData.get('file') as File | null;
    if (!file) {
      return NextResponse.json({ success: false, error: 'No file uploaded' }, { status: 400 });
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json({ success: false, error: 'File size exceeds 5MB limit' }, { status: 400 });
    }

    const contentType = file.type || 'image/webp';
    if (!ALLOWED_MIME_TYPES.has(contentType)) {
      return NextResponse.json({ success: false, error: 'Unsupported image format. Use WebP, PNG, or JPEG.' }, { status: 400 });
    }

    const supabase = getSupabaseAdmin();

    // Remove previous avatar from Supabase Storage if stored there
    const currentProfile = await prisma.profile.findUnique({
      where: { userId: user.id },
      select: { avatar: true },
    });

    if (currentProfile?.avatar) {
      const oldPath = extractStoragePath(currentProfile.avatar);
      if (oldPath) {
        const { error: removeError } = await supabase.storage.from(AVATAR_BUCKET).remove([oldPath]);
        if (removeError) {
          console.error('Failed to delete old avatar from Supabase Storage:', removeError.message);
        }
      }
    }

    const ext = contentType === 'image/png' ? 'png' : contentType === 'image/jpeg' || contentType === 'image/jpg' ? 'jpg' : 'webp';
    const filePath = `${user.id}/${Date.now()}.${ext}`;
    const buffer = Buffer.from(await file.arrayBuffer());

    const { error: uploadError } = await supabase.storage
      .from(AVATAR_BUCKET)
      .upload(filePath, buffer, {
        contentType,
        upsert: true,
      });

    if (uploadError) {
      return NextResponse.json({ success: false, error: `Upload failed: ${uploadError.message}` }, { status: 500 });
    }

    const { data: publicUrlData } = supabase.storage.from(AVATAR_BUCKET).getPublicUrl(filePath);
    const avatarUrl = publicUrlData.publicUrl;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: user.id },
        data: { avatar: avatarUrl },
      }),
      prisma.profile.update({
        where: { userId: user.id },
        data: { avatar: avatarUrl },
      }),
    ]);

    return NextResponse.json(successResponse({ avatar: avatarUrl }, 'Profile picture uploaded successfully'));
  } catch (error) {
    return handleError(error);
  }
}
