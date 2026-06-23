import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripService } from '@/server/services/trip.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripUpdateSchema } from '@/server/validators/travel-wishlist.validator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TripService();
    const trip = await service.getById(id, user.id);
    if (!trip) return NextResponse.json({ success: false, message: 'Trip not found' }, { status: 404 });
    return NextResponse.json(successResponse(trip, 'Trip retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TripUpdateSchema.parse(body);
    const service = new TripService();
    const trip = await service.update(id, user.id, data);
    if (!trip) return NextResponse.json({ success: false, message: 'Trip not found' }, { status: 404 });
    return NextResponse.json(successResponse(trip, 'Trip updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TripService();
    const trip = await service.delete(id, user.id);
    if (!trip) return NextResponse.json({ success: false, message: 'Trip not found' }, { status: 404 });
    return NextResponse.json(successResponse(trip, 'Trip deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
