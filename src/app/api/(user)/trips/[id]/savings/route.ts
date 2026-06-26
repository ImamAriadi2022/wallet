import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TripService } from '@/server/user/travel/TripService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TripSavingSchema } from '@/server/user/travel/TravelWishlistValidator';
import { NotFoundError } from '@/server/shared/errors/AppError';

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
