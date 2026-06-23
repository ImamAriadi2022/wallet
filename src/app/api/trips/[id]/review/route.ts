import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripReviewService } from '@/server/services/trip-review.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripReviewSchema } from '@/server/validators/travel-wishlist.validator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TripReviewService();
    const review = await service.getByTrip(id, user.id);
    if (!review) return NextResponse.json({ success: false, message: 'Review not found' }, { status: 404 });
    return NextResponse.json(successResponse(review, 'Review retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TripReviewSchema.parse(body);
    const service = new TripReviewService();
    const review = await service.upsert(id, user.id, data);
    return NextResponse.json(successResponse(review, 'Review saved successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
