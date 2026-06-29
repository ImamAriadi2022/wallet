import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { HoldingService } from '@/server/user/investments/HoldingService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { UpdateHoldingSchema } from '@/shared/validators/finance/HoldingSchema';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new HoldingService();
    const holding = await service.getById(id, user.id);
    if (!holding) throw new NotFoundError('Holding not found');
    return NextResponse.json(successResponse(holding, 'Holding retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = UpdateHoldingSchema.parse(body);
    const service = new HoldingService();
    const holding = await service.update(id, user.id, data);
    if (!holding) throw new NotFoundError('Holding not found');
    return NextResponse.json(successResponse(holding, 'Holding updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new HoldingService();
    const holding = await service.delete(id, user.id);
    if (!holding) throw new NotFoundError('Holding not found');
    return NextResponse.json(successResponse(holding, 'Holding deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
