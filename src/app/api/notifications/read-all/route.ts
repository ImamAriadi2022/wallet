import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { NotificationService } from '@/server/services/notification.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new NotificationService();

export async function PUT(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const result = await service.markAllAsRead(user.id);
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
