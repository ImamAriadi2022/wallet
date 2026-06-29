import prisma from "@/server/shared/database/Prisma";

export class AIAnalyticsService {
  async getAI(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [totalRequests, quotaUsage, featureCount, feedbacks, tokenUsage, todayRequests] = await Promise.all([
      prisma.aIUsage.count(where),
      prisma.aIQuota.aggregate({ _sum: { usedToday: true, dailyLimit: true } }),
      prisma.aIUsage.groupBy({ by: ['feature'], where, _count: { id: true }, orderBy: { _count: { id: 'desc' } }, take: 10 }),
      prisma.aIFeedback.findMany({ select: { rating: true } }),
      prisma.aIUsage.aggregate({ where, _sum: { tokens: true } }),
      prisma.aIUsage.count({
        where: {
          ...where,
          createdAt: {
            ...(where.createdAt || {}),
            gte: where.createdAt?.gte || new Date(new Date().setHours(0, 0, 0, 0)),
          },
        },
      }),
    ]);

    const totalQuotaUsed = quotaUsage._sum.usedToday || 0;
    const totalQuotaAvailable = quotaUsage._sum.dailyLimit || 1;
    const quotaConsumptionRate = parseFloat(((totalQuotaUsed / totalQuotaAvailable) * 100).toFixed(1));
    const avgRating = feedbacks.length > 0 ? parseFloat((feedbacks.reduce((s, f) => s + f.rating, 0) / feedbacks.length).toFixed(1)) : 0;
    const satisfactionScore = avgRating > 0 ? parseFloat(((avgRating / 5) * 100).toFixed(1)) : 0;
    const totalTokens = tokenUsage._sum.tokens || 0;
    const estimatedCost = parseFloat((totalTokens * 0.00001).toFixed(2));

    return {
      totalRequests,
      todayRequests,
      totalQuotaUsed, totalQuotaAvailable, quotaConsumptionRate,
      mostUsedFeatures: featureCount.map(f => ({ feature: f.feature, count: f._count.id })),
      avgRating, satisfactionScore,
      totalFeedback: feedbacks.length,
      totalTokens,
      estimatedCost,
    };
  }

  async getQuotaTrend(days = 30) {
    const trend = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date); dayEnd.setHours(23, 59, 59, 999);
      
      const count = await prisma.aIUsage.count({ where: { createdAt: { gte: dayStart, lte: dayEnd } } });
      trend.push({ date: dayStart.toISOString().split('T')[0], requests: count });
    }
    return trend;
  }
}
