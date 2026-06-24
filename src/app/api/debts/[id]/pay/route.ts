import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { DebtService } from '@/server/services/debt.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { z } from 'zod';
import { NotFoundError } from '@/server/errors/app-error';

const PayDebtSchema = z.object({
  paymentAmount: z.number().positive('Payment amount must be positive'),
});

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { paymentAmount } = PayDebtSchema.parse(body);
    const service = new DebtService();
    const debt = await service.payDebt(id, user.id, paymentAmount);
    if (!debt) throw new NotFoundError('Debt not found');
    return NextResponse.json(successResponse(debt, 'Debt payment recorded successfully'));
  } catch (error) {
    return handleError(error);
  }
}
