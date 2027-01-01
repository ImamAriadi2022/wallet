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

    const [planDist] = await Promise.all([
      prisma.subscription.groupBy({ by: ['planId'], _count: { id: true }, orderBy: { _count: { id: 'desc' } } }),
    ]);

    const planDistribution: Record<string, number> = {};
    const planIds = planDist.map(p => p.planId);
    const plans = await prisma.plan.findMany({ where: { id: { in: planIds } }, select: { id: true, name: true } });
    const planNameMap = new Map(plans.map(p => [p.id, p.name]));
    for (const entry of planDist) {
      planDistribution[planNameMap.get(entry.planId) || entry.planId] = entry._count.id;
    }

    return {
      planDistribution,
    };
  }
}
