import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { AdminUserService } from '@/server/services/admin-user.service';
import { AuditLogService } from '@/server/services/audit-log.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new AdminUserService();
const auditLog = new AuditLogService();

export async function GET(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const result = await service.getById(params.id);
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: any) {
  try {
    const admin = await authGuard(req);
    adminGuard(admin);
    const body = await req.json();
    const result = await service.update(params.id, body);
    await auditLog.log({ userId: admin.id, action: 'USER_UPDATED', resource: 'User', resourceId: params.id, metadata: { changes: Object.keys(body) } });
    return NextResponse.json(successResponse(result, 'User updated'));
  } catch (error) {
    return handleError(error);
  }
}
