import prisma from "@/server/shared/database/Prisma";

export class FunnelAnalyticsService {
  async getFunnel(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [totalRegistered, totalFirstLogin, totalFeatureUsage, totalAiUsage, totalGoals, totalSubscriptions] = await Promise.all([
      prisma.user.count(where),
      prisma.analyticsEvent.count({ where: { ...where, eventName: 'USER_LOGIN' }, }),
      prisma.analyticsEvent.groupBy({
        by: ['userId'],
        where: { ...where, eventCategory: { not: 'AUTH' }, userId: { not: null } },
        _count: { id: true },
      }),
      prisma.aIUsage.count(),
      prisma.goal.count(),
      prisma.subscription.count({ where: { status: { not: 'FREE' } } }),
    ]);

    const usersWithFeatureUsage = totalFeatureUsage.length;

    const steps = [
      { name: 'Register', count: totalRegistered, percentage: 100 },
      { name: 'First Login', count: totalFirstLogin, percentage: totalRegistered > 0 ? parseFloat(((totalFirstLogin / totalRegistered) * 100).toFixed(1)) : 0 },
      { name: 'First Feature Usage', count: usersWithFeatureUsage, percentage: totalRegistered > 0 ? parseFloat(((usersWithFeatureUsage / totalRegistered) * 100).toFixed(1)) : 0 },
      { name: 'First AI Usage', count: totalAiUsage, percentage: totalRegistered > 0 ? parseFloat(((totalAiUsage / totalRegistered) * 100).toFixed(1)) : 0 },
      { name: 'First Goal', count: totalGoals, percentage: totalRegistered > 0 ? parseFloat(((totalGoals / totalRegistered) * 100).toFixed(1)) : 0 },
      { name: 'Subscription', count: totalSubscriptions, percentage: totalRegistered > 0 ? parseFloat(((totalSubscriptions / totalRegistered) * 100).toFixed(1)) : 0 },
    ];

    const dropoffs = [];
    for (let i = 1; i < steps.length; i++) {
      const dropoff = parseFloat((((steps[i - 1].count - steps[i].count) / steps[i - 1].count) * 100).toFixed(1));
      dropoffs.push({ from: steps[i - 1].name, to: steps[i].name, dropoffRate: Math.max(0, dropoff) });
    }

    return { steps, dropoffs };
  }
}
