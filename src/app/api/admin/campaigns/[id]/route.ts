import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { CampaignService } from '@/server/admin/campaigns/CampaignService';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new CampaignService();
const auditLog = new AuditLogService();

export async function GET(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const campaign = await service.getById(params.id);
    if (!campaign) return NextResponse.json(successResponse(null, 'Campaign not found'), { status: 404 });
    return NextResponse.json(successResponse(campaign));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: any) {
  try {
    const admin = await authGuard(req);
    adminGuard(admin);
    const body = await req.json();
    const campaign = await service.update(params.id, body);
    if (!campaign) return NextResponse.json(successResponse(null, 'Campaign not found'), { status: 404 });
    await auditLog.log({ userId: admin.id, action: 'CAMPAIGN_UPDATED', resource: 'Campaign', resourceId: params.id, metadata: { changes: Object.keys(body) } });
    return NextResponse.json(successResponse(campaign, 'Campaign updated'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: any) {
  try {
    const admin = await authGuard(req);
    adminGuard(admin);
    const campaign = await service.getById(params.id);
    if (!campaign) return NextResponse.json(successResponse(null, 'Campaign not found'), { status: 404 });
    await service.delete(params.id);
    await auditLog.log({ userId: admin.id, action: 'CAMPAIGN_DELETED', resource: 'Campaign', resourceId: params.id, metadata: {} });
    return NextResponse.json(successResponse(null, 'Campaign deleted'));
  } catch (error) {
    return handleError(error);
  }
}
