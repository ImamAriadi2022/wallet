import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { CampaignService } from '@/server/admin/campaigns/CampaignService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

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
