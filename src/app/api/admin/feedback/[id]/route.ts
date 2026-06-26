import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { FeedbackService } from '@/server/admin/campaigns/FeedbackService';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new FeedbackService();
const auditLog = new AuditLogService();

export async function GET(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const result = await service.getByIdAdmin(params.id);
    if (!result) return NextResponse.json(successResponse(null, 'Feedback not found'), { status: 404 });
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
    const result = await service.updateAdmin(params.id, body);
    if (!result) return NextResponse.json(successResponse(null, 'Feedback not found'), { status: 404 });
    await auditLog.log({ userId: admin.id, action: 'FEEDBACK_UPDATED', resource: 'Feedback', resourceId: params.id, metadata: { changes: Object.keys(body) } });
    return NextResponse.json(successResponse(result, 'Feedback updated'));
  } catch (error) {
    return handleError(error);
  }
}
