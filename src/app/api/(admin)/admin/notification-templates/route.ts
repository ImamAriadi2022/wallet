import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { NotificationTemplateService } from '@/server/admin/system/NotificationTemplateService';
import { NotificationTemplateSchema } from '@/server/admin/system/TemplateValidator';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new NotificationTemplateService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const result = await service.getAll();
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
    const data = NotificationTemplateSchema.parse(body);
    const result = await service.create(data);
    return NextResponse.json(successResponse(result), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
