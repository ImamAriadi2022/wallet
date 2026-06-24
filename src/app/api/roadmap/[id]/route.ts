import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { RoadmapService } from '@/server/services/roadmap.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { RoadmapFeatureUpdateSchema } from '@/server/validators/roadmap.validator';
import { NotFoundError } from '@/server/errors/app-error';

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
