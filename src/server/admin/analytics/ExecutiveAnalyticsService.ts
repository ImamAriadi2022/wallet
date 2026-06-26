import { UserEngagementService } from "@/server/admin/analytics/UserEngagementService";
import { ProductivityAnalyticsService } from "@/server/admin/analytics/ProductivityAnalyticsService";
import { SubscriptionAnalyticsService } from "@/server/admin/analytics/SubscriptionAnalyticsService";
import { AIAnalyticsService } from "@/server/admin/analytics/AIAnalyticsService";
import { TravelAnalyticsService } from "@/server/admin/analytics/TravelAnalyticsService";
import { FinanceAnalyticsService } from "@/server/admin/analytics/FinanceAnalyticsService";

export class ExecutiveAnalyticsService {
  async getExecutive() {
    const engagement = new UserEngagementService();
    const productivity = new ProductivityAnalyticsService();
    const subscription = new SubscriptionAnalyticsService();
    const ai = new AIAnalyticsService();
    const travel = new TravelAnalyticsService();
    const finance = new FinanceAnalyticsService();

    const [eng, prod, sub, aiData, trav, fin] = await Promise.all([
      engagement.getEngagement(),
      productivity.getProductivity(),
      subscription.getSubscription(),
      ai.getAI(),
      travel.getTravel(),
      finance.getFinance(),
    ]);

    const platformHealth = parseFloat(((eng.engagementScore * 0.2 + prod.avgProductivityScore * 0.2 + sub.conversionRate * 0.2 + aiData.satisfactionScore * 0.15 + trav.totalTrips * 0.05 + fin.budgetAchievement * 0.2)).toFixed(1));
    const growthScore = parseFloat(((sub.upgradeRate * 0.3 + (eng.newUsers / Math.max(1, eng.totalUsers)) * 100 * 0.3 + sub.subscriptionRetention * 0.4)).toFixed(1));
    const engagementScore = eng.engagementScore;
    const revenueScore = parseFloat(((sub.mrr / 1000) * 100).toFixed(1));
    const retentionScore = parseFloat(((sub.subscriptionRetention * 0.6 + prod.avgProductivityScore * 0.4)).toFixed(1));
    const aiScore = aiData.satisfactionScore;
    const productivityScore = prod.avgProductivityScore;
    const travelScore = trav.totalTrips > 0 ? 100 : 0;

    return {
      platformHealth: Math.min(100, platformHealth),
      growthScore: Math.min(100, growthScore),
      engagementScore,
      revenueScore: Math.min(100, revenueScore),
      retentionScore: Math.min(100, retentionScore),
      aiScore,
      productivityScore,
      travelScore,
      details: {
        totalUsers: eng.totalUsers,
        activeUsers: eng.activeUsers,
        mrr: sub.mrr,
        arr: sub.arr,
        conversionRate: sub.conversionRate,
        subscriptionRetention: sub.subscriptionRetention,
        avgProductivityScore: prod.avgProductivityScore,
        aiSatisfaction: aiData.satisfactionScore,
        totalTrips: trav.totalTrips,
      },
    };
  }
}
