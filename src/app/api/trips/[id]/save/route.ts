import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TripService } from '@/server/user/travel/TripService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TripSavingSchema } from '@/server/user/travel/TravelWishlistValidator';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const { amount, accountId } = TripSavingSchema.parse(body);
    const service = new TripService();
    const trip = await service.save(id, user.id, amount, accountId);
    return NextResponse.json(successResponse(trip, 'Travel saving successful'), { status: 200 });
  } catch (error) {
    return handleError(error);
  }
}
