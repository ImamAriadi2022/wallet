import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { SubscriptionService } from '@/server/services/subscription.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const service = new SubscriptionService();
    const subscriptions = await service.getAll();
    return NextResponse.json(successResponse(subscriptions, 'Subscriptions retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
