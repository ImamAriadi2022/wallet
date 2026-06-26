import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { FeatureFlagService } from '@/server/admin/system/FeatureFlagService';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new FeatureFlagService();
const auditLog = new AuditLogService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const flags = await service.getAll();
    return NextResponse.json(successResponse(flags));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const flag = await service.create(body);
    await auditLog.log({ userId: user.id, action: 'FEATURE_FLAG_CREATED', resource: 'FeatureFlag', resourceId: flag.id, metadata: { key: body.key, isEnabled: body.isEnabled } });
    return NextResponse.json(successResponse(flag, 'Feature flag created'), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
