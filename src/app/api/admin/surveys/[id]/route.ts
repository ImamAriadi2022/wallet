import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { SurveyService } from '@/server/admin/campaigns/SurveyService';
import { AuditLogService } from '@/server/admin/audit/AuditLogService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new SurveyService();
const auditLog = new AuditLogService();

export async function GET(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const survey = await service.getById(params.id);
    if (!survey) return NextResponse.json(successResponse(null, 'Survey not found'), { status: 404 });
    return NextResponse.json(successResponse(survey));
  } catch (error) {
    return handleError(error);
  }
}

export async function PUT(req: NextRequest, { params }: any) {
  try {
    const admin = await authGuard(req);
    adminGuard(admin);
    const body = await req.json();
    const survey = await service.update(params.id, body);
    if (!survey) return NextResponse.json(successResponse(null, 'Survey not found'), { status: 404 });
    await auditLog.log({ userId: admin.id, action: 'SURVEY_UPDATED', resource: 'Survey', resourceId: params.id, metadata: { changes: Object.keys(body) } });
    return NextResponse.json(successResponse(survey, 'Survey updated'));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: any) {
  try {
    const admin = await authGuard(req);
    adminGuard(admin);
    const survey = await service.getById(params.id);
    if (!survey) return NextResponse.json(successResponse(null, 'Survey not found'), { status: 404 });
    await service.delete(params.id);
    await auditLog.log({ userId: admin.id, action: 'SURVEY_DELETED', resource: 'Survey', resourceId: params.id, metadata: {} });
    return NextResponse.json(successResponse(null, 'Survey deleted'));
  } catch (error) {
    return handleError(error);
  }
}
