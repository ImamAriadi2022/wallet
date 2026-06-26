import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TripAgendaService } from '@/server/user/travel/TripAgendaService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TripAgendaUpdateSchema } from '@/server/user/travel/TravelWishlistValidator';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const tripId = req.nextUrl.searchParams.get('tripId');
    if (!tripId) return NextResponse.json({ success: false, message: 'tripId query parameter is required' }, { status: 400 });
    const body = await req.json();
    const data = TripAgendaUpdateSchema.parse(body);
    const service = new TripAgendaService();
    const item = await service.update(id, tripId, user.id, data);
    if (!item) return NextResponse.json({ success: false, message: 'Agenda item not found' }, { status: 404 });
    return NextResponse.json(successResponse(item, 'Agenda item updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const tripId = req.nextUrl.searchParams.get('tripId');
    if (!tripId) return NextResponse.json({ success: false, message: 'tripId query parameter is required' }, { status: 400 });
    const service = new TripAgendaService();
    const item = await service.delete(id, tripId, user.id);
    if (!item) return NextResponse.json({ success: false, message: 'Agenda item not found' }, { status: 404 });
    return NextResponse.json(successResponse(item, 'Agenda item deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
