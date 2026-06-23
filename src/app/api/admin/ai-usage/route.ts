import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { adminGuard } from '@/server/guards/admin.guard';
import { AIUsageService } from '@/server/services/ai-usage.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
