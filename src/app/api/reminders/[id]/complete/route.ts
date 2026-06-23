import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { ReminderService } from '@/server/services/reminder.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
