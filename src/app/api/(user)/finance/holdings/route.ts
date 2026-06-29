import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { HoldingService } from '@/server/user/investments/HoldingService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CreateHoldingSchema } from '@/shared/validators/finance/HoldingSchema';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new HoldingService();
    const holdings = await service.getAll(user.id);
    return NextResponse.json(successResponse(holdings, 'Holdings retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = CreateHoldingSchema.parse(body);
    const service = new HoldingService();
    const holding = await service.create(user.id, data);
    return NextResponse.json(successResponse(holding, 'Holding created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
