import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { AnnouncementService } from '@/server/services/announcement.service';
import { AnnouncementReadRepository } from '@/server/repositories/announcement-read.repository';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
