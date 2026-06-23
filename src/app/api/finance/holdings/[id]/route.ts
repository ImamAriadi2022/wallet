import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { HoldingService } from '@/server/services/holding.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { HoldingUpdateSchema } from '@/server/validators/finance.validator';
import { NotFoundError } from '@/server/errors/app-error';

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
    const data = HoldingUpdateSchema.parse(body);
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
