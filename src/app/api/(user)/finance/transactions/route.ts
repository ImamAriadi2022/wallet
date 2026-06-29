import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TransactionService } from '@/server/user/finance/TransactionService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CreateTransactionSchema } from '@/shared/validators/finance/TransactionSchema';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const { searchParams } = new URL(req.url);

    const filter = {
      accountId: searchParams.get('accountId') || undefined,
      type: searchParams.get('type') || undefined,
      category: searchParams.get('category') || undefined,
      startDate: searchParams.get('startDate') || undefined,
      endDate: searchParams.get('endDate') || undefined,
      q: searchParams.get('q') || undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 10,
      sortBy: searchParams.get('sortBy') || 'transactionDate',
      sortOrder: (searchParams.get('sortOrder') as 'asc' | 'desc') || 'desc',
    };

    const service = new TransactionService();
    const result = await service.getAll(user.id, filter);
    return NextResponse.json(successResponse(result.data, 'Transactions retrieved successfully', result.meta));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = CreateTransactionSchema.parse(body);
    const service = new TransactionService();
    const transaction = await service.create(user.id, data);
    return NextResponse.json(successResponse(transaction, 'Transaction created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
