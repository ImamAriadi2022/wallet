import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { FeatureFlagService } from '@/server/services/feature-flag.service';
import { AuditLogService } from '@/server/services/audit-log.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new FeatureFlagService();
const auditLog = new AuditLogService();

export async function GET(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const flag = await service.getById(params.id);
    return NextResponse.json(successResponse(flag));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const oldFlag = await service.getById(params.id);
    const flag = await service.update(params.id, body);
    if (body.isEnabled !== undefined && body.isEnabled !== oldFlag.isEnabled) {
      await auditLog.log({ userId: user.id, action: 'FEATURE_FLAG_TOGGLED', resource: 'FeatureFlag', resourceId: flag.id, metadata: { key: flag.key, from: oldFlag.isEnabled, to: body.isEnabled } });
    } else {
      await auditLog.log({ userId: user.id, action: 'FEATURE_FLAG_UPDATED', resource: 'FeatureFlag', resourceId: flag.id, metadata: { key: flag.key } });
    }
    return NextResponse.json(successResponse(flag, 'Feature flag updated'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const flag = await service.getById(params.id);
    await service.delete(params.id);
    await auditLog.log({ userId: user.id, action: 'FEATURE_FLAG_DELETED', resource: 'FeatureFlag', resourceId: params.id, metadata: { key: flag.key } });
    return NextResponse.json(successResponse(null, 'Feature flag deleted'));
  } catch (error) {
    return handleError(error);
  }
}
