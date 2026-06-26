import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SubscriptionService } from '@/server/user/billing/SubscriptionService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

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
