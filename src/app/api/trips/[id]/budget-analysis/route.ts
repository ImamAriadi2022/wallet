import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/guards/auth.guard';
import { BudgetAnalysisService } from '@/server/services/budget-analysis.service';
import { successResponse } from '@/server/utils/response';
import { handleError } from '@/server/utils/error-handler';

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
