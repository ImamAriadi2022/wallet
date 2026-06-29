import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TransactionService } from '@/server/user/finance/TransactionService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { UpdateTransactionSchema } from '@/shared/validators/finance/TransactionSchema';
import { NotFoundError } from '@/server/shared/errors/AppError';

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
    const data = UpdateTransactionSchema.parse(body);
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
