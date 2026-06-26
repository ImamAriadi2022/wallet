import prisma from "@/server/shared/database/Prisma";

export class KPIService {
  private async getCountForPeriod(table: string, dateField: string, start: Date, end: Date, where?: any): Promise<number> {
    const whereClause = { ...where, [dateField]: { gte: start, lte: end } };
    return (prisma as any)[table].count({ where: whereClause });
  }

  async getKPI(period: 'week' | 'month' | 'quarter' | 'year') {
    const now = new Date();
    const periods: Record<string, { currentStart: Date; prevStart: Date }> = {
      week: {
        currentStart: new Date(now.getTime() - 7 * 86400000),
        prevStart: new Date(now.getTime() - 14 * 86400000),
      },
      month: {
        currentStart: new Date(now.getTime() - 30 * 86400000),
        prevStart: new Date(now.getTime() - 60 * 86400000),
      },
      quarter: {
        currentStart: new Date(now.getTime() - 90 * 86400000),
        prevStart: new Date(now.getTime() - 180 * 86400000),
      },
      year: {
        currentStart: new Date(now.getTime() - 365 * 86400000),
        prevStart: new Date(now.getTime() - 730 * 86400000),
      },
    };

    const p = periods[period];
    const endDate = now;

    const [currentUsers, prevUsers, currentRevenue, prevRevenue, currentEvents, prevEvents, currentSubs, prevSubs, currentAI, prevAI] = await Promise.all([
      prisma.user.count({ where: { createdAt: { gte: p.currentStart, lte: endDate } } }),
      prisma.user.count({ where: { createdAt: { gte: p.prevStart, lte: p.currentStart } } }),
      prisma.invoice.aggregate({ where: { createdAt: { gte: p.currentStart, lte: endDate }, status: 'PAID' }, _sum: { amount: true } }),
      prisma.invoice.aggregate({ where: { createdAt: { gte: p.prevStart, lte: p.currentStart }, status: 'PAID' }, _sum: { amount: true } }),
      prisma.analyticsEvent.count({ where: { createdAt: { gte: p.currentStart, lte: endDate } } }),
      prisma.analyticsEvent.count({ where: { createdAt: { gte: p.prevStart, lte: p.currentStart } } }),
      prisma.subscription.count({ where: { createdAt: { gte: p.currentStart, lte: endDate }, status: 'ACTIVE' } }),
      prisma.subscription.count({ where: { createdAt: { gte: p.prevStart, lte: p.currentStart }, status: 'ACTIVE' } }),
      prisma.aIUsage.count({ where: { createdAt: { gte: p.currentStart, lte: endDate } } }),
      prisma.aIUsage.count({ where: { createdAt: { gte: p.prevStart, lte: p.currentStart } } }),
    ]);

    const calcGrowth = (current: number, prev: number) => prev > 0 ? parseFloat((((current - prev) / prev) * 100).toFixed(1)) : current > 0 ? 100 : 0;

    return {
      period,
      userGrowth: calcGrowth(currentUsers, prevUsers),
      revenueGrowth: calcGrowth(currentRevenue._sum.amount || 0, prevRevenue._sum.amount || 0),
      engagementGrowth: calcGrowth(currentEvents, prevEvents),
      subscriptionGrowth: calcGrowth(currentSubs, prevSubs),
      aiGrowth: calcGrowth(currentAI, prevAI),
      details: {
        currentUsers, prevUsers,
        currentRevenue: currentRevenue._sum.amount || 0,
        prevRevenue: prevRevenue._sum.amount || 0,
        currentEvents, prevEvents,
        currentSubs, prevSubs,
        currentAI, prevAI,
      },
    };
  }
}
