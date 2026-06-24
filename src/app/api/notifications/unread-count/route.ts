import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { NotificationService } from '@/server/services/notification.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const notificationService = new NotificationService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const count = await notificationService.countUnread(user.id);
    return NextResponse.json(successResponse({ count }));
  } catch (error) {
    return handleError(error);
  }
}
