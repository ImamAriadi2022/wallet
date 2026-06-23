import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { CampaignService } from '@/server/services/campaign.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';
import { CampaignUpdateSchema } from '@/server/validators/collaboration.validator';

export async function PUT(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const body = await req.json();
    const data = CampaignUpdateSchema.parse(body);
    const service = new CampaignService();
    const campaign = await service.update(id, data);
    if (!campaign) return NextResponse.json({ success: false, message: 'Campaign not found' }, { status: 404 });
    return NextResponse.json(successResponse(campaign, 'Campaign updated successfully'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { id } = await params;
    const service = new CampaignService();
    const campaign = await service.delete(id);
    if (!campaign) return NextResponse.json({ success: false, message: 'Campaign not found' }, { status: 404 });
    return NextResponse.json(successResponse(campaign, 'Campaign deleted successfully'));
  } catch (error) {
    return handleError(error);
  }
}
