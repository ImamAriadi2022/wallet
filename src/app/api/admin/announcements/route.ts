import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { AnnouncementService } from '@/server/services/announcement.service';
import { AnnouncementSchema } from '@/server/validators/announcement.validator';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new AnnouncementService();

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
    const data = AnnouncementSchema.parse(body);
    const result = await service.create(data);
    return NextResponse.json(successResponse(result), { status: 201 });
  } catch (error) {
    return handleError(error);
  }
}
