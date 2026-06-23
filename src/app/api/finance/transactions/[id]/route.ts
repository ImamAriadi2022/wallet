import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TransactionService } from '@/server/services/transaction.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TransactionUpdateSchema } from '@/server/validators/finance.validator';
import { NotFoundError } from '@/server/errors/app-error';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TransactionService();
    const transaction = await service.getById(id, user.id);
    if (!transaction) throw new NotFoundError('Transaction not found');
    return NextResponse.json(successResponse(transaction, 'Transaction retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TransactionUpdateSchema.parse(body);
    const service = new TransactionService();
    const transaction = await service.update(id, user.id, data);
    if (!transaction) throw new NotFoundError('Transaction not found');
    return NextResponse.json(successResponse(transaction, 'Transaction updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TransactionService();
    const transaction = await service.delete(id, user.id);
    if (!transaction) throw new NotFoundError('Transaction not found');
    return NextResponse.json(successResponse(transaction, 'Transaction deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
