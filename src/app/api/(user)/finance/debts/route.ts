import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { DebtService } from '@/server/user/debts/DebtService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CreateDebtSchema } from '@/shared/validators/finance/DebtSchema';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new DebtService();
    const debts = await service.getAll(user.id);
    return NextResponse.json(successResponse(debts, 'Debts retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = CreateDebtSchema.parse(body);
    const service = new DebtService();
    const debt = await service.create(user.id, data);
    return NextResponse.json(successResponse(debt, 'Debt created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
