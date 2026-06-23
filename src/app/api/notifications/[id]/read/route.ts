import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { NotificationService } from '@/server/services/notification.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
