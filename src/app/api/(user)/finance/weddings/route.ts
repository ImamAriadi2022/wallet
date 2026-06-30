import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { WeddingEventService } from '@/server/user/weddings/WeddingEventService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CreateWeddingEventSchema } from '@/shared/validators/finance/WeddingEventSchema';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new WeddingEventService();
    const events = await service.getAll(user.id);
    return NextResponse.json(successResponse(events, 'Wedding events retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = CreateWeddingEventSchema.parse(body);
    const service = new WeddingEventService();
    const event = await service.create(user.id, data);
    return NextResponse.json(successResponse(event, 'Wedding event created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}