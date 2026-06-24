import { NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { superAdminGuard } from '@/server/guards/admin.guard';
import { ProductionReadinessService } from '@/server/services/production-readiness.service';
import { handleError } from '@/server/utils/error-handler';
import { successResponse } from '@/server/utils/response';

const readinessService = new ProductionReadinessService();

export async function GET(req: Request) {
  try {
    const user = await authGuard(req as any);
    superAdminGuard(user);
    const result = await readinessService.getScore();
    return NextResponse.json(successResponse(result));
  } catch (error) {
    return handleError(error);
  }
}
