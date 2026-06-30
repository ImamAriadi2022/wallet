import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { WeddingEventService } from '@/server/user/weddings/WeddingEventService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { UpdateWeddingEventSchema } from '@/shared/validators/finance/WeddingEventSchema';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new WeddingEventService();
    const event = await service.getById(id, user.id);
    if (!event) throw new NotFoundError('Wedding event not found');
    return NextResponse.json(successResponse(event, 'Wedding event retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = UpdateWeddingEventSchema.parse(body);
    const service = new WeddingEventService();
    const event = await service.update(id, user.id, data);
    if (!event) throw new NotFoundError('Wedding event not found');
    return NextResponse.json(successResponse(event, 'Wedding event updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new WeddingEventService();
    const event = await service.delete(id, user.id);
    if (!event) throw new NotFoundError('Wedding event not found');
    return NextResponse.json(successResponse(event, 'Wedding event deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}