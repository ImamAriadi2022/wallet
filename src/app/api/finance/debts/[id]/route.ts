import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { DebtService } from '@/server/services/debt.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { DebtUpdateSchema } from '@/server/validators/finance.validator';
import { NotFoundError } from '@/server/errors/app-error';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new DebtService();
    const debt = await service.getById(id, user.id);
    if (!debt) throw new NotFoundError('Debt not found');
    return NextResponse.json(successResponse(debt, 'Debt retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = DebtUpdateSchema.parse(body);
    const service = new DebtService();
    const debt = await service.update(id, user.id, data);
    if (!debt) throw new NotFoundError('Debt not found');
    return NextResponse.json(successResponse(debt, 'Debt updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new DebtService();
    const debt = await service.delete(id, user.id);
    if (!debt) throw new NotFoundError('Debt not found');
    return NextResponse.json(successResponse(debt, 'Debt deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
