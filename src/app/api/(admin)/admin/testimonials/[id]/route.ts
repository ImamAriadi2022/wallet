import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';

const auditLog = new AuditLogService();

export async function PUT(req: NextRequest, { params }: any) {
  try {
    const admin = await authGuard(req);
    adminGuard(admin);
    const body = await req.json();
    const data: any = {};
    if (body.status) data.status = body.status;
    const updated = await prisma.testimonial.update({ where: { id: params.id }, data });
    await auditLog.log({ userId: admin.id, action: 'TESTIMONIAL_UPDATED', resource: 'Testimonial', resourceId: params.id, metadata: { status: body.status } });
    return NextResponse.json(successResponse(updated, 'Testimonial updated'));
  } catch (error) {
    return handleError(error);
  }
}
