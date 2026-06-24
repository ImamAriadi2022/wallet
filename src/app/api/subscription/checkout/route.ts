import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { rateLimitGuard } from '@/server/guards/rate-limit.guard';
import { InvoiceService } from '@/server/services/invoice.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { SubscriptionUpgradeSchema } from '@/server/validators/ai-subscription.validator';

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
