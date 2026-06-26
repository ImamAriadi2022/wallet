import { NextRequest, NextResponse } from 'next/server';
import { authGuard } from '@/server/shared/auth/AuthGuard';
import { adminGuard } from '@/server/shared/permissions/AdminGuard';
import { successResponse } from '@/server/shared/utils/Response';
import { handleError } from '@/server/shared/utils/ErrorHandler';
import prisma from '@/server/shared/database/Prisma';

export async function GET(req: NextRequest) {
  try {
    const admin = await authGuard(req);
    adminGuard(admin);

    const [totalUsers, activeUsers, usersByMonth, subscriptionsByMonth, invoices, feedbackByMonth, aiUsageByMonth, campaigns, surveys, testimonials] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.user.groupBy({ by: ['createdAt'], _count: { id: true }, orderBy: { createdAt: 'asc' } }),
      prisma.subscription.groupBy({ by: ['createdAt'], _count: { id: true }, orderBy: { createdAt: 'asc' } }),
      prisma.invoice.aggregate({ _sum: { amount: true } }),
      prisma.feedback.groupBy({ by: ['createdAt'], _count: { id: true }, orderBy: { createdAt: 'asc' } }),
      prisma.aIUsage.groupBy({ by: ['createdAt'], _count: { id: true }, orderBy: { createdAt: 'asc' } }),
      prisma.campaign.count(),
      prisma.survey.count(),
      prisma.testimonial.count(),
    ]);

    return NextResponse.json(successResponse({
      userGrowth: { totalUsers, activeUsers, trend: usersByMonth.map(u => ({ date: u.createdAt, count: u._count.id })) },
      subscriptionGrowth: subscriptionsByMonth.map(s => ({ date: s.createdAt, count: s._count.id })),
      revenueTrend: { totalInvoiced: invoices._sum.amount || 0 },
      feedbackTrend: feedbackByMonth.map(f => ({ date: f.createdAt, count: f._count.id })),
      aiUsageTrend: aiUsageByMonth.map(a => ({ date: a.createdAt, count: a._count.id })),
      campaignPerformance: { totalCampaigns: campaigns },
      surveyCompletion: { totalSurveys: surveys },
      testimonialStatistics: { totalTestimonials: testimonials },
    }));
  } catch (error) {
    return handleError(error);
  }
}
