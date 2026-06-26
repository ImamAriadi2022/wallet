import { NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { ProductionReadinessService } from '@/server/admin/system/ProductionReadinessService';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import { successResponse } from '@/server/shared/utils/Response';

const readinessService = new ProductionReadinessService();

export async function GET(req: Request) {
  try {
    const user = await authGuard(req as any);
    adminGuard(user);
    const result = await readinessService.getScore();
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
