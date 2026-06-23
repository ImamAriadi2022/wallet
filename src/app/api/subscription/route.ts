import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { SubscriptionService } from '@/server/services/subscription.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new SubscriptionService();
    const subscription = await service.getByUserId(user.id);
    return NextResponse.json(successResponse(subscription, 'Subscription retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
