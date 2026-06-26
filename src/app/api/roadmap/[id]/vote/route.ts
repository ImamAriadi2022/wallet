import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { RoadmapService } from '@/server/admin/campaigns/RoadmapService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { RoadmapVoteSchema } from '@/server/admin/campaigns/RoadmapValidator';
import { NotFoundError } from '@/server/shared/errors/AppError';

export async function POST(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    await authGuard(req);
    const { id } = await params;
    const body = await req.json();
    const data = RoadmapVoteSchema.parse(body);
    const service = new RoadmapService();
    const feature = await service.vote(id, data.userId, data.interest);
    if (!feature) throw new NotFoundError('Roadmap feature not found');
    return NextResponse.json(successResponse(feature, 'Vote recorded successfully'));
  } catch (error) {
    return handleError(error);
  }
}
