import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { AIAnalyticsService } from '@/server/admin/analytics/AIAnalyticsService';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';

const service = new AIAnalyticsService();

export async function GET(req: NextRequest) {
  try {
    const user = await authGuard(req);
    adminGuard(user);
    const searchParams = req.nextUrl.searchParams;
    const startDate = searchParams.get('startDate') ? new Date(searchParams.get('startDate')!) : undefined;
    const endDate = searchParams.get('endDate') ? new Date(searchParams.get('endDate')!) : undefined;
    const days = searchParams.get('days') ? parseInt(searchParams.get('days')!) : undefined;
    const derivedStartDate = !startDate && days ? new Date(Date.now() - (days * 86400000)) : startDate;

    const ai = await service.getAI(derivedStartDate, endDate);
    let quotaTrend = undefined;
    if (days) {
      quotaTrend = await service.getQuotaTrend(days);
    }
    return NextResponse.json(successResponse({ ai, quotaTrend }));
  } catch (error) {
    return handleError(error);
  }
}
