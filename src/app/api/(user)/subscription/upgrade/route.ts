import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { SubscriptionService } from '@/server/user/billing/SubscriptionService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { SubscriptionUpgradeSchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = SubscriptionUpgradeSchema.parse(body);
    const service = new SubscriptionService();
    const subscription = await service.upgrade(user.id, data);
    return NextResponse.json(successResponse(subscription, 'Plan upgraded successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
