import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { RoadmapService } from '@/server/admin/campaigns/RoadmapService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { RoadmapFeatureSchema } from '@/server/admin/campaigns/RoadmapValidator';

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
