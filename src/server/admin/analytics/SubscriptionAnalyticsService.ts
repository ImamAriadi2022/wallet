import prisma from "@/server/shared/database/Prisma";

export class SubscriptionAnalyticsService {
  async getSubscription(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [totalUsers, subscriptions, invoices, invoiceAgg] = await Promise.all([
      prisma.user.count(),
      prisma.subscription.groupBy({ by: ['status'], _count: { id: true } }),
      prisma.invoice.count(where),
      prisma.invoice.aggregate({ where: { ...where, status: 'PAID' }, _sum: { amount: true } }),
    ]);

    const freeSub = subscriptions.find(s => s.status === 'FREE')?._count.id || 0;
    const activeSubs = subscriptions.find(s => s.status === 'ACTIVE')?._count.id || 0;
    const expiredSubs = subscriptions.find(s => s.status === 'EXPIRED')?._count.id || 0;
    const paidUsers = activeSubs;
    const freeUsers = freeSub + (totalUsers - (freeSub + activeSubs + expiredSubs));
    const upgradeRate = totalUsers > 0 ? parseFloat(((paidUsers / totalUsers) * 100).toFixed(1)) : 0;
    const conversionRate = totalUsers > 0 ? parseFloat(((paidUsers / totalUsers) * 100).toFixed(1)) : 0;
    const subscriptionRetention = (activeSubs + expiredSubs) > 0
      ? parseFloat(((activeSubs / (activeSubs + expiredSubs)) * 100).toFixed(1))
      : 0;
    const revenue = invoiceAgg._sum.amount || 0;
    const mrr = parseFloat((revenue / 12).toFixed(2));
    const arr = parseFloat(revenue.toFixed(2));

    return {
      totalUsers, freeUsers, proUsers: paidUsers, lifetimeUsers: 0,
      activeSubscriptions: activeSubs, expiredSubscriptions: expiredSubs,
      upgradeRate, conversionRate, subscriptionRetention,
      revenue, mrr, arr, totalInvoices: invoices,
    };
  }

  async getRevenueTrend(days = 30) {
    const trend = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date); dayEnd.setHours(23, 59, 59, 999);
      
      const agg = await prisma.invoice.aggregate({
        where: { createdAt: { gte: dayStart, lte: dayEnd }, status: 'PAID' },
        _sum: { amount: true },
      });
      trend.push({ date: dayStart.toISOString().split('T')[0], revenue: agg._sum.amount || 0 });
    }
    return trend;
  }
}
