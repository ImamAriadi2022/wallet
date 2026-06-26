import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { CampaignService } from '@/server/admin/campaigns/CampaignService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { CampaignUpdateSchema } from '@/server/user/teams/CollaborationValidator';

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
