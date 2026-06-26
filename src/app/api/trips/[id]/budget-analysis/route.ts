import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { BudgetAnalysisService } from '@/server/user/budgets/BudgetAnalysisService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

export async function GET(req: NextRequest, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await authGuard(req);
    const { id } = await params;
    const service = new BudgetAnalysisService();
    const analysis = await service.analyzeTrip(id, user.id);
    if (!analysis) return NextResponse.json({ success: false, message: 'Trip not found' }, { status: 404 });
    return NextResponse.json(successResponse(analysis, 'Budget analysis retrieved successfully'));
  } catch (error) {
    return handleError(error);
  }
}
