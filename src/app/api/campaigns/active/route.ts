import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { CampaignService } from '@/server/services/campaign.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new CampaignService();
    const campaigns = await service.getActive();
    return NextResponse.json(successResponse(campaigns, 'Active campaigns retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
