import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TransactionService } from '@/server/services/transaction.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TransactionSchema } from '@/server/validators/finance.validator';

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
    const data = TransactionSchema.parse(body);
    const service = new TransactionService();
    const transaction = await service.create(user.id, data);
    return NextResponse.json(successResponse(transaction, 'Transaction created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
