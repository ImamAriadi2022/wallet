import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { StorageService, DEFAULT_SIGNED_URL_TTL_SECONDS } from '@/server/shared/lib/StorageService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { ForbiddenError } from '@/server/shared/errors/AppError';

const SignedUrlRequestSchema = z.object({
  path: z.string().min(1, 'Storage path is required'),
  expiresIn: z.number().int().min(60).max(60 * 60 * 24 * 7).optional(),
});

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const { path, expiresIn } = SignedUrlRequestSchema.parse(body);

    if (!StorageService.isOwnedByUser(path, user.id)) {
      throw new ForbiddenError('You do not have permission to access this file');
    }

    const signedUrl = await StorageService.getSignedUrl(
      path,
      expiresIn ?? DEFAULT_SIGNED_URL_TTL_SECONDS
    );

    return NextResponse.json(
      successResponse({ path, signedUrl }, 'Signed URL generated successfully')
    );
  } catch (error) {
    return handleError(error);
  }
}
