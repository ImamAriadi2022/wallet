import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { AdminUserService } from '@/server/admin/users/AdminUserService';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new AdminUserService();
const auditLog = new AuditLogService();

export async function POST(req: NextRequest, { params }: any) {
  try {
    const admin = await authGuard(req);
    adminGuard(admin);
    const result = await service.activate(params.id);
    await auditLog.log({ userId: admin.id, action: 'USER_ACTIVATED', resource: 'User', resourceId: params.id, metadata: { username: result.username } });
    return NextResponse.json(successResponse(result, 'User activated'));
  } catch (error) {
    return handleError(error);
  }
}
