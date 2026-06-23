import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { AdminUserService } from '@/server/services/admin-user.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

const service = new AdminUserService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const { searchParams } = new URL(req.url);
    const result = await service.getAll({
      page: searchParams.get('page') ? parseInt(searchParams.get('page')!, 10) : 1,
      limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!, 10) : 20,
      search: searchParams.get('search') || undefined,
      status: searchParams.get('status') || undefined,
    });
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
