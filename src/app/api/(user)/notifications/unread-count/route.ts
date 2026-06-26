import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { NotificationService } from '@/server/user/notifications/NotificationService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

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
