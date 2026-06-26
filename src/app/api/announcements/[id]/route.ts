import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { AnnouncementService } from '@/server/admin/campaigns/AnnouncementService';
import { AnnouncementReadRepository } from '@/server/admin/campaigns/AnnouncementReadRepository';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new AnnouncementService();
const readRepo = new AnnouncementReadRepository();

export async function GET(
  req: NextRequest,
  { params }: any
) {
  try {
    const user = await authGuard(req);
    const result = await service.getById(params.id);
    const existing = await readRepo.findByUserAndAnnouncement(user.id, params.id);
    if (!existing) {
      await readRepo.markAsRead(params.id, user.id);
    }
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
