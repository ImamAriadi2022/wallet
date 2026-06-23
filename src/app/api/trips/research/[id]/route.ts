import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripResearchService } from '@/server/services/trip-research.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripResearchUpdateSchema } from '@/server/validators/travel-wishlist.validator';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const tripId = req.nextUrl.searchParams.get('tripId');
    if (!tripId) return NextResponse.json({ success: false, message: 'tripId query parameter is required' }, { status: 400 });
    const body = await req.json();
    const data = TripResearchUpdateSchema.parse(body);
    const service = new TripResearchService();
    const item = await service.update(id, tripId, user.id, data);
    if (!item) return NextResponse.json({ success: false, message: 'Research item not found' }, { status: 404 });
    return NextResponse.json(successResponse(item, 'Research item updated successfully'));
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
    const service = new TripResearchService();
    const item = await service.delete(id, tripId, user.id);
    if (!item) return NextResponse.json({ success: false, message: 'Research item not found' }, { status: 404 });
    return NextResponse.json(successResponse(item, 'Research item deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
