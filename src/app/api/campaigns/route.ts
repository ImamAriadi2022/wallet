import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { CampaignService } from '@/server/admin/campaigns/CampaignService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CampaignSchema } from '@/server/user/teams/CollaborationValidator';

export async function GET(req: NextRequest) {
  try {
    await authGuard(req);
    const service = new CampaignService();
    const campaigns = await service.getAll();
    return NextResponse.json(successResponse(campaigns, 'Campaigns retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const data = CampaignSchema.parse(body);
    const service = new CampaignService();
    const campaign = await service.create(data);
    return NextResponse.json(successResponse(campaign, 'Campaign created successfully'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
