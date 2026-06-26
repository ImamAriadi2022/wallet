import prisma from "@/server/shared/database/Prisma";

export class UserEngagementService {
  async getEngagement(startDate?: Date, endDate?: Date) {
    const now = new Date();
    const start = startDate || new Date(now.getTime() - 30 * 86400000);
    const end = endDate || now;

    const [dau, wau, mau, totalUsers, returningUsers, eventUsers] = await Promise.all([
      // DAU - events in last 24h
      prisma.analyticsEvent.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: new Date(now.getTime() - 86400000) }, userId: { not: null } },
        _count: { id: true },
      }),
      // WAU - events in last 7 days
      prisma.analyticsEvent.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: new Date(now.getTime() - 7 * 86400000) }, userId: { not: null } },
        _count: { id: true },
      }),
      // MAU - events in last 30 days
      prisma.analyticsEvent.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: start }, userId: { not: null } },
        _count: { id: true },
      }),
      prisma.user.count(),
      // Returning users (have events in both this period and previous)
      prisma.analyticsEvent.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: new Date(now.getTime() - 60 * 86400000), lt: start }, userId: { not: null } },
        _count: { id: true },
      }),
      // Active users in period
      prisma.analyticsEvent.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: start, lte: end }, userId: { not: null } },
        _count: { id: true },
      }),
    ]);

    const dailyActiveUsers = dau.length;
    const weeklyActiveUsers = wau.length;
    const monthlyActiveUsers = mau.length;
    const activeUsersInPeriod = eventUsers.length;
    const returningUserCount = eventUsers.filter(eu => returningUsers.some(ru => ru.userId === eu.userId)).length;
    const newUsers = activeUsersInPeriod - returningUserCount;
    const inactiveUsers = totalUsers - activeUsersInPeriod;

    const engagementScore = totalUsers > 0
      ? parseFloat((((dailyActiveUsers * 0.3 + weeklyActiveUsers * 0.3 + monthlyActiveUsers * 0.4) / totalUsers) * 100).toFixed(1))
      : 0;

    return {
      dailyActiveUsers,
      weeklyActiveUsers,
      monthlyActiveUsers,
      totalUsers,
      activeUsers: activeUsersInPeriod,
      returningUsers: returningUserCount,
      newUsers: Math.max(0, newUsers),
      inactiveUsers: Math.max(0, inactiveUsers),
      engagementScore,
      period: { start, end },
    };
  }

  async getEngagementTrend(days = 30) {
    const trend = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      const dayStart = new Date(date);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date);
      dayEnd.setHours(23, 59, 59, 999);
      
      const count = await prisma.analyticsEvent.groupBy({
        by: ['userId'],
        where: { createdAt: { gte: dayStart, lte: dayEnd }, userId: { not: null } },
        _count: { id: true },
      });
      
      trend.push({
        date: dayStart.toISOString().split('T')[0],
        activeUsers: count.length,
        totalEvents: count.reduce((sum, u) => sum + u._count.id, 0),
      });
    }
    return trend;
  }
}
