import prisma from "@/server/shared/database/Prisma";
import { SubscriptionAnalyticsService } from "@/server/admin/analytics/SubscriptionAnalyticsService";

export class DashboardService {
  async getDashboard() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const subscription = new SubscriptionAnalyticsService();

    const [totalUsers, activeUsers, newUsersToday, totalTeams, totalProjects, totalGoals, totalTrips, totalWishlist, totalFeedback, totalTestimonials, totalAiRequests, activeSubscriptions, invoices] = await Promise.all([
      prisma.user.count(),
      prisma.user.count({ where: { status: 'ACTIVE' } }),
      prisma.user.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.team.count(),
      prisma.project.count(),
      prisma.goal.count(),
      prisma.trip.count(),
      prisma.wishlist.count(),
      prisma.feedback.count(),
      prisma.testimonial.count(),
      prisma.aIUsage.count(),
      prisma.subscription.count({ where: { status: 'ACTIVE' } }),
      prisma.invoice.aggregate({ _sum: { amount: true } }),
    ]);
    const subscriptionSummary = await subscription.getSubscription(todayStart, now);

    return {
      totalUsers,
      activeUsers,
      newUsersToday,
      totalTeams,
      totalProjects,
      totalGoals,
      totalTrips,
      totalWishlist,
      totalFeedback,
      totalTestimonials,
      totalAiRequests,
      totalActiveSubscriptions: activeSubscriptions,
      revenueSummary: { totalInvoiced: invoices._sum.amount || 0 },
      subscriptionSummary,
      systemHealth: { databaseStatus: 'connected' },
    };
  }
}
