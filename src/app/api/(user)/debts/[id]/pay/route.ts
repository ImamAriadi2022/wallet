import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { DebtService } from '@/server/user/debts/DebtService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { z } from 'zod';
import { NotFoundError } from '@/server/shared/errors/AppError';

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
