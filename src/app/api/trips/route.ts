import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripService } from '@/server/services/trip.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripSchema } from '@/server/validators/travel-wishlist.validator';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new TripService();
    const trips = await service.getAll(user.id);
    return NextResponse.json(successResponse(trips, 'Trips retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = TripSchema.parse(body);
    const service = new TripService();
    const trip = await service.create(user.id, data);
    return NextResponse.json(successResponse(trip, 'Trip created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
