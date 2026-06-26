import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { SubscriptionService } from '@/server/user/billing/SubscriptionService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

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
