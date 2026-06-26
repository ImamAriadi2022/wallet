import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { NotificationService } from '@/server/user/notifications/NotificationService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new NotificationService();

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const result = await service.markAsRead(id, user.id);
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
