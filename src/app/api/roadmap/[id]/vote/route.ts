import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { RoadmapService } from '@/server/services/roadmap.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { RoadmapVoteSchema } from '@/server/validators/roadmap.validator';
import { NotFoundError } from '@/server/errors/app-error';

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
