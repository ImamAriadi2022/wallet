import prisma from "@/server/shared/database/Prisma";

export class AdminAnalyticsService {
  async getSocialAnalytics() {
    const [totalTeams, totalMembers, totalFeedback, totalTestimonials, approvedTestimonials, avgRating, totalSurveys, activeSurveys, totalSurveyResponses, totalCampaigns, activeCampaigns] = await Promise.all([
      prisma.team.count(),
      prisma.teamMember.count(),
      prisma.feedback.count(),
      prisma.testimonial.count(),
      prisma.testimonial.count({ where: { status: 'APPROVED' } }),
      prisma.testimonial.aggregate({ _avg: { rating: true } }),
      prisma.survey.count(),
      prisma.survey.count({ where: { isActive: true } }),
      prisma.surveyResponse.count(),
      prisma.campaign.count(),
      prisma.campaign.count({ where: { isActive: true } }),
    ]);

    const surveyCompletionRate = totalSurveyResponses > 0 && totalSurveys > 0
      ? parseFloat(((totalSurveyResponses / (totalSurveys * 5)) * 100).toFixed(1))
      : 0;

    return {
      totalTeams,
      totalMembers,
      totalFeedback,
      totalTestimonials,
      approvedTestimonials,
      avgRating: parseFloat((avgRating._avg.rating || 0).toFixed(1)),
      totalSurveys,
      activeSurveys,
      totalSurveyResponses,
      surveyCompletionRate,
      totalCampaigns,
      activeCampaigns,
    };
  }

  async getAnalytics() {
    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate());

    const [totalRequests, todayRequests, quotaAgg, usageAgg, topUsersRaw, planDist] = await Promise.all([
      prisma.aIUsage.count(),
      prisma.aIUsage.count({ where: { createdAt: { gte: todayStart } } }),
      prisma.aIQuota.aggregate({ _sum: { usedToday: true } }),
      prisma.aIUsage.groupBy({ by: ['feature'], _count: { id: true }, orderBy: { _count: { id: 'desc' } }, take: 1 }),
      prisma.aIUsage.groupBy({ by: ['userId'], _count: { id: true }, _sum: { tokens: true }, orderBy: { _count: { id: 'desc' } }, take: 10 }),
      prisma.subscription.groupBy({ by: ['planId'], _count: { id: true }, orderBy: { _count: { id: 'desc' } } }),
    ]);

    const planDistribution: Record<string, number> = {};
    const planIds = planDist.map(p => p.planId);
    const plans = await prisma.plan.findMany({ where: { id: { in: planIds } }, select: { id: true, name: true } });
    const planNameMap = new Map(plans.map(p => [p.id, p.name]));
    for (const entry of planDist) {
      planDistribution[planNameMap.get(entry.planId) || entry.planId] = entry._count.id;
    }

    const topUserIds = topUsersRaw.map(u => u.userId);
    const users = await prisma.user.findMany({ where: { id: { in: topUserIds } }, select: { id: true, username: true, name: true, avatar: true } });
    const userMap = new Map(users.map(u => [u.id, u]));
    const topUsers = topUsersRaw.map(u => ({ user: userMap.get(u.userId) || { id: u.userId }, requests: u._count.id, totalTokens: u._sum.tokens || 0 }));

    return {
      totalRequests,
      todayRequests,
      quotaConsumption: quotaAgg._sum.usedToday || 0,
      mostUsedFeature: usageAgg.length > 0 ? usageAgg[0].feature : null,
      topUsers,
      planDistribution,
    };
  }
}
