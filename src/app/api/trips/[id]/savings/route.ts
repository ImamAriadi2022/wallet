import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripService } from '@/server/services/trip.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripSavingSchema } from '@/server/validators/travel-wishlist.validator';
import { NotFoundError } from '@/server/errors/app-error';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TripSavingSchema.parse(body);
    const service = new TripService();
    const trip = await service.save(id, user.id, data.amount, data.accountId);
    if (!trip) throw new NotFoundError('Trip not found');
    return NextResponse.json(successResponse(trip, 'Trip savings added successfully'));
  } catch (error) {
    return handleError(error);
  }
}
