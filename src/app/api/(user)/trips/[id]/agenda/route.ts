import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TripAgendaService } from '@/server/user/travel/TripAgendaService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TripAgendaSchema } from '@/server/user/travel/TravelWishlistValidator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TripAgendaService();
    const items = await service.getAllByTrip(id, user.id);
    return NextResponse.json(successResponse(items, 'Agenda items retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TripAgendaSchema.parse(body);
    const service = new TripAgendaService();
    const item = await service.create(id, user.id, data);
    return NextResponse.json(successResponse(item, 'Agenda item created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
