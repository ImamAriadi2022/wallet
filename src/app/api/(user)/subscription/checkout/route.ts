import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { rateLimitGuard } from '@/server/shared/middlewares/RateLimitGuard';
import { InvoiceService } from '@/server/user/billing/InvoiceService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { SubscriptionUpgradeSchema } from '@/server/shared/validators/AISubscriptionValidator';

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    await rateLimitGuard('SUBSCRIPTION_CHECKOUT', user.id);
    const body = await req.json();
    const data = SubscriptionUpgradeSchema.parse(body);
    const service = new InvoiceService();
    const invoice = await service.createInvoice({ userId: user.id, subscriptionId: data.planId, amount: 0, status: 'PENDING', paymentMethod: 'MANUAL' });
    return NextResponse.json(successResponse(invoice, 'Checkout initiated successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
