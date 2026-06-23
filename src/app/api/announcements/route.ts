import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { AnnouncementService } from '@/server/services/announcement.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new AnnouncementService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const result = await service.getAll();
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
