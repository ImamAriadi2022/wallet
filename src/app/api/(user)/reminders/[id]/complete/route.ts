import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { ReminderService } from '@/server/user/notifications/ReminderService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new ReminderService();

export async function POST(
  req: NextRequest,
  { params }: any
) {
  try {
    const user = await authGuard(req);
    const result = await service.complete(params.id, user.id);
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
