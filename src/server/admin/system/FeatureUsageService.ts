import prisma from "@/server/shared/database/Prisma";

export class FeatureUsageService {
  async getFeatureUsage(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [eventCounts, totalUsers] = await Promise.all([
      prisma.analyticsEvent.groupBy({
        by: ['eventSource', 'eventName'],
        where: { ...where, eventSource: { not: null } },
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 50,
      }),
      prisma.user.count(),
    ]);

    // Count distinct users per event source
    const eventSources = [...new Set(eventCounts.map(e => e.eventSource).filter(Boolean))];
    const userCounts = await Promise.all(
      eventSources.map(async (source) => {
        const users = await prisma.analyticsEvent.findMany({
          where: { ...where, eventSource: source },
          select: { userId: true },
          distinct: ['userId'],
        });
        return { eventSource: source, uniqueUsers: users.filter(u => u.userId).length };
      })
    );

    const features = eventCounts.map(e => {
      const uc = userCounts.find(u => u.eventSource === e.eventSource);
      const uniqueUsers = uc?.uniqueUsers || 0;
      return {
        feature: e.eventSource || 'unknown',
        eventName: e.eventName,
        totalEvents: e._count.id,
        uniqueUsers,
        adoptionRate: totalUsers > 0 ? parseFloat(((uniqueUsers / totalUsers) * 100).toFixed(1)) : 0,
      };
    });

    const featureAdoption = userCounts.map(uc => ({
      feature: uc.eventSource || 'unknown',
      uniqueUsers: uc.uniqueUsers,
      adoptionRate: totalUsers > 0 ? parseFloat(((uc.uniqueUsers / totalUsers) * 100).toFixed(1)) : 0,
    }));

    const mostUsed = features.slice(0, 10);
    const leastUsed = features.slice(-10).reverse();

    return { mostUsed, leastUsed, featureAdoption, totalFeatures: features.length, totalUsers };
  }

  async getFeatureGrowth(days = 30) {
    const now = new Date();
    const periods = [
      { label: 'this_period', start: new Date(now.getTime() - days * 86400000) },
      { label: 'prev_period', start: new Date(now.getTime() - days * 2 * 86400000), end: new Date(now.getTime() - days * 86400000) },
    ];

    const results = await Promise.all(periods.map(async (period) => {
      const where: any = { eventSource: { not: null }, createdAt: { gte: period.start } };
      if (period.end) where.createdAt.lte = period.end;
      const data = await prisma.analyticsEvent.groupBy({
        by: ['eventSource'],
        where,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 20,
      });
      return { label: period.label, data: data.map(d => ({ feature: d.eventSource, count: d._count.id })) };
    }));

    const thisPeriod = results[0].data;
    const prevPeriod = results[1].data;

    return thisPeriod.map(current => {
      const prev = prevPeriod.find(p => p.feature === current.feature);
      const prevCount = prev?.count || 0;
      const growth = prevCount > 0 ? parseFloat((((current.count - prevCount) / prevCount) * 100).toFixed(1)) : 100;
      return { feature: current.feature, currentCount: current.count, previousCount: prevCount, growth };
    }).sort((a, b) => b.growth - a.growth);
  }
}
