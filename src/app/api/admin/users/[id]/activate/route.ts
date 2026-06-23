import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { AdminUserService } from '@/server/services/admin-user.service';
import { AuditLogService } from '@/server/services/audit-log.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
