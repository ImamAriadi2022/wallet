import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { AccountService } from '@/server/user/accounts/AccountService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CreateAccountSchema } from '@/shared/validators/finance/AccountSchema';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new AccountService();
    const accounts = await service.getAll(user.id);
    return NextResponse.json(successResponse(accounts, 'Accounts retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = CreateAccountSchema.parse(body);
    const service = new AccountService();
    const account = await service.create(user.id, data);
    return NextResponse.json(successResponse(account, 'Account created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
