import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripAgendaService } from '@/server/services/trip-agenda.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripAgendaSchema } from '@/server/validators/travel-wishlist.validator';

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
