import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { RoadmapService } from '@/server/services/roadmap.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { RoadmapFeatureSchema } from '@/server/validators/roadmap.validator';

export async function GET(req: NextRequest) {
  try {
    await authGuard(req);
    const service = new RoadmapService();
    const features = await service.getAll();
    return NextResponse.json(successResponse(features, 'Roadmap features retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const body = await req.json();
    const data = RoadmapFeatureSchema.parse(body);
    const service = new RoadmapService();
    const feature = await service.create(user.id, data);
    return NextResponse.json(successResponse(feature, 'Roadmap feature created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
