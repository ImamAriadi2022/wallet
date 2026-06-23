import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { AccountService } from '@/server/services/account.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { AccountUpdateSchema } from '@/server/validators/finance.validator';
import { NotFoundError } from '@/server/errors/app-error';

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
    const data = AccountUpdateSchema.parse(body);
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
