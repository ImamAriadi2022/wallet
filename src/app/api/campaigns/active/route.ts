import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { CampaignService } from '@/server/admin/campaigns/CampaignService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    await authGuard(req);
    const service = new CampaignService();
    const campaigns = await service.getActive();
    return NextResponse.json(successResponse(campaigns, 'Active campaigns retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
