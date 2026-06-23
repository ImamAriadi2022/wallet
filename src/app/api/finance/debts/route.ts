import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { DebtService } from '@/server/services/debt.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { DebtSchema } from '@/server/validators/finance.validator';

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
    const data = DebtSchema.parse(body);
    const service = new DebtService();
    const debt = await service.create(user.id, data);
    return NextResponse.json(successResponse(debt, 'Debt created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
