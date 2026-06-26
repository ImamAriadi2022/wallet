import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { ProductivitySummaryService } from '@/server/user/tasks/ProductivitySummaryService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    const service = new ProductivitySummaryService();
    const summary = await service.getSummary(user.id);
    return NextResponse.json(successResponse(summary, 'Productivity summary retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
