import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripReviewService } from '@/server/services/trip-review.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripReviewUpdateSchema } from '@/server/validators/travel-wishlist.validator';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const tripId = req.nextUrl.searchParams.get('tripId');
    if (!tripId) return NextResponse.json({ success: false, message: 'tripId query parameter is required' }, { status: 400 });
    const body = await req.json();
    const data = TripReviewUpdateSchema.parse(body);
    const service = new TripReviewService();
    const review = await service.upsert(tripId, user.id, data);
    return NextResponse.json(successResponse(review, 'Review updated successfully'));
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
    const service = new TripReviewService();
    const review = await service.delete(id, tripId, user.id);
    if (!review) return NextResponse.json({ success: false, message: 'Review not found' }, { status: 404 });
    return NextResponse.json(successResponse(review, 'Review deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
