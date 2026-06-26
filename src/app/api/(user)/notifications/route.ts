import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { NotificationService } from '@/server/user/notifications/NotificationService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new NotificationService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const sp = req.nextUrl.searchParams;
    const filters = {
      page: sp.get('page') ? Number(sp.get('page')) : undefined,
      limit: sp.get('limit') ? Number(sp.get('limit')) : undefined,
      category: sp.get('category') ?? undefined,
      priority: sp.get('priority') ?? undefined,
      unreadOnly: sp.get('unreadOnly') === 'true' ? true : undefined,
      startDate: sp.get('startDate') ?? undefined,
      endDate: sp.get('endDate') ?? undefined,
    };
    const result = await service.getAll(user.id, filters);
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
