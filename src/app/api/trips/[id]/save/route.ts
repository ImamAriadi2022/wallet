import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripService } from '@/server/services/trip.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripSavingSchema } from '@/server/validators/travel-wishlist.validator';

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
