import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TripService } from '@/server/user/travel/TripService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TripUpdateSchema } from '@/server/user/travel/TravelWishlistValidator';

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
