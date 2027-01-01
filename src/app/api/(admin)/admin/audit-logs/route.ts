import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new AuditLogService();

const CreateAuditLogSchema = z.object({
  action: z.string().min(1),
  resource: z.string().min(1).default('AdminConsole'),
  resourceId: z.string().optional(),
  metadata: z.any().optional(),
  severity: z.string().optional(),
  requestId: z.string().optional(),
});

function getIpAddress(req: NextRequest) {
  return (
    req.headers.get('x-real-ip') ||
    req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
    null
  );
}

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { searchParams } = new URL(req.url);
    const filters = {
      userId: searchParams.get('userId') || undefined,
      action: searchParams.get('action') || undefined,
      resource: searchParams.get('resource') || undefined,
      startDate: searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined,
      endDate: searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined,
      search: searchParams.get('search') || undefined,
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!, 10) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : 20,
    };
    const result = await service.getAll(filters);
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}

export async function POST(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);

    const body = await req.json();
    const data = CreateAuditLogSchema.parse(body);

    const log = await service.log({
      userId: user.id,
      action: data.action,
      resource: data.resource,
      resourceId: data.resourceId,
      metadata: data.metadata,
      severity: data.severity,
      requestId: data.requestId,
      ipAddress: getIpAddress(req) || undefined,
      userAgent: req.headers.get('user-agent') || undefined,
    });

    return NextResponse.json(successResponse(log, 'Audit log created successfully'));
  } catch (error) {
    return handleError(error);
  }
}
