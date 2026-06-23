import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { TripResearchService } from '@/server/services/trip-research.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { TripResearchSchema } from '@/server/validators/travel-wishlist.validator';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new TripResearchService();
    const items = await service.getAllByTrip(id, user.id);
    return NextResponse.json(successResponse(items, 'Research items retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = TripResearchSchema.parse(body);
    const service = new TripResearchService();
    const item = await service.create(id, user.id, data);
    return NextResponse.json(successResponse(item, 'Research item created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
