import prisma from "@/server/shared/database/Prisma";

export class RetentionAnalyticsService {
  async getRetention() {
    const now = new Date();
    
    // Get all users with their first event date
    const firstEvents = await prisma.analyticsEvent.groupBy({
      by: ['userId'],
      _min: { createdAt: true },
      where: { userId: { not: null } },
    });

    const totalUsers = firstEvents.length;
    if (totalUsers === 0) {
      return { day1: 0, day7: 0, day30: 0, totalUsers: 0 };
    }

    // For each user, check if they returned on day+1, day+7, day+30
    let day1Count = 0;
    let day7Count = 0;
    let day30Count = 0;

    for (const fe of firstEvents) {
      if (!fe.userId || !fe._min.createdAt) continue;
      const firstDate = fe._min.createdAt;

      const day1End = new Date(firstDate.getTime() + 1 * 86400000);
      const day7End = new Date(firstDate.getTime() + 7 * 86400000);
      const day30End = new Date(firstDate.getTime() + 30 * 86400000);

      if (day1End > now) continue;

      const [d1, d7, d30] = await Promise.all([
        prisma.analyticsEvent.count({ where: { userId: fe.userId, createdAt: { gte: firstDate, lte: day1End } } }),
        prisma.analyticsEvent.count({ where: { userId: fe.userId, createdAt: { gte: firstDate, lte: day7End } } }),
        prisma.analyticsEvent.count({ where: { userId: fe.userId, createdAt: { gte: firstDate, lte: day30End } } }),
      ]);

      if (d1 > 1) day1Count++;
      if (d7 > 1) day7Count++;
      if (d30 > 1) day30Count++;
    }

    return {
      day1: totalUsers > 0 ? parseFloat(((day1Count / totalUsers) * 100).toFixed(1)) : 0,
      day7: totalUsers > 0 ? parseFloat(((day7Count / totalUsers) * 100).toFixed(1)) : 0,
      day30: totalUsers > 0 ? parseFloat(((day30Count / totalUsers) * 100).toFixed(1)) : 0,
      totalUsers,
    };
  }

  async getFeatureRetention() {
    const sources = await prisma.analyticsEvent.findMany({
      where: { eventSource: { not: null } },
      select: { eventSource: true, userId: true },
      distinct: ['eventSource', 'userId'],
    });

    const featureMap = new Map<string, Set<string>>();
    for (const s of sources) {
      if (!s.eventSource || !s.userId) continue;
      if (!featureMap.has(s.eventSource)) featureMap.set(s.eventSource, new Set());
      featureMap.get(s.eventSource)!.add(s.userId);
    }

    const sorted = [...featureMap.entries()]
      .map(([feature, users]) => ({ feature, uniqueUsers: users.size }))
      .sort((a, b) => b.uniqueUsers - a.uniqueUsers)
      .slice(0, 10);

    return sorted;
  }
}
