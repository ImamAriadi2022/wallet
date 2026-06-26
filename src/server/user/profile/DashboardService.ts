import prisma from "@/server/shared/database/Prisma";

export class DashboardService {
  async getDashboard() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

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
      systemHealth: { databaseStatus: 'connected' },
    };
  }
}
