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
    const result = await service.resetSubscription(params.id);
    await auditLog.log({ userId: admin.id, action: 'SUBSCRIPTION_RESET', resource: 'Subscription', resourceId: result.id || params.id, metadata: { resetType: 'admin' } });
    return NextResponse.json(successResponse(result, 'Subscription reset to Free plan'));
  } catch (error) {
    return handleError(error);
  }
}
