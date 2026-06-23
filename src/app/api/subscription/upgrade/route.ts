import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { SubscriptionService } from '@/server/services/subscription.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { SubscriptionUpgradeSchema } from '@/server/validators/ai-subscription.validator';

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
