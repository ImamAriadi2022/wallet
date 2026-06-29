import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { AccountService } from '@/server/user/accounts/AccountService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { UpdateAccountSchema } from '@/shared/validators/finance/AccountSchema';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new AccountService();
    const account = await service.getById(id, user.id);
    if (!account) throw new NotFoundError('Account not found');
    return NextResponse.json(successResponse(account, 'Account retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = UpdateAccountSchema.parse(body);
    const service = new AccountService();
    const account = await service.update(id, user.id, data);
    if (!account) throw new NotFoundError('Account not found');
    return NextResponse.json(successResponse(account, 'Account updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new AccountService();
    const account = await service.delete(id, user.id);
    if (!account) throw new NotFoundError('Account not found');
    return NextResponse.json(successResponse(account, 'Account deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
