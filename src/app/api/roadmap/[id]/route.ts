import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { RoadmapService } from '@/server/admin/campaigns/RoadmapService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { RoadmapFeatureUpdateSchema } from '@/server/admin/campaigns/RoadmapValidator';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await authGuard(req);
    const { id } = await params;
    const service = new RoadmapService();
    const feature = await service.getById(id);
    if (!feature) throw new NotFoundError('Roadmap feature not found');
    return NextResponse.json(successResponse(feature, 'Roadmap feature retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = RoadmapFeatureUpdateSchema.parse(body);
    const service = new RoadmapService();
    const feature = await service.update(id, data);
    if (!feature) throw new NotFoundError('Roadmap feature not found');
    return NextResponse.json(successResponse(feature, 'Roadmap feature updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await authGuard(req);
    const { id } = await params;
    const service = new RoadmapService();
    const feature = await service.delete(id);
    if (!feature) throw new NotFoundError('Roadmap feature not found');
    return NextResponse.json(successResponse(feature, 'Roadmap feature deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
