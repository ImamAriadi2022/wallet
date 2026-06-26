import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { TripReviewService } from '@/server/user/travel/TripReviewService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { TripReviewSchema } from '@/server/user/travel/TravelWishlistValidator';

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
