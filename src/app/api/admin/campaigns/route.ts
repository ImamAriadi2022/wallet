import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { CampaignService } from '@/server/services/campaign.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new CampaignService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const campaigns = await service.getAll();
    return NextResponse.json(successResponse(campaigns));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const campaign = await service.create(body);
    return NextResponse.json(successResponse(campaign, 'Campaign created'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
