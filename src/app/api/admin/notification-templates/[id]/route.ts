import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { NotificationTemplateService } from '@/server/services/notification-template.service';
import { NotificationTemplateSchema } from '@/server/validators/template.validator';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new NotificationTemplateService();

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
    const user = await authGuard(req);
    adminGuard(user);
    const body = await req.json();
    const data = NotificationTemplateSchema.parse(body);
    const result = await service.update(params.id, data);
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}

export async function DELETE(req: NextRequest, { params }: any) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    await service.delete(params.id);
    return NextResponse.json(successResponse(null, 'Notification template deleted'));
  } catch (error) {
    return handleError(error);
  }
}
