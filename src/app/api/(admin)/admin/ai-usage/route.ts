import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { AIUsageService } from '@/server/shared/lib/AIUsageService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const service = new AIUsageService();
    const logs = await service.getUsageLogs();
    return NextResponse.json(successResponse(logs, 'AI usage logs retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
