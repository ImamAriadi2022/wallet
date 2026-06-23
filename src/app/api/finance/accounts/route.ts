import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { AccountService } from '@/server/services/account.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { AccountSchema } from '@/server/validators/finance.validator';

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
    const data = AccountSchema.parse(body);
    const service = new AccountService();
    const account = await service.create(user.id, data);
    return NextResponse.json(successResponse(account, 'Account created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
