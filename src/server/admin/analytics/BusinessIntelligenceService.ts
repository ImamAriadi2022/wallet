import { ExecutiveAnalyticsService } from "@/server/admin/analytics/ExecutiveAnalyticsService";
import { KPIService } from "@/server/admin/analytics/KPIService";
import { UserEngagementService } from "@/server/admin/analytics/UserEngagementService";
import { FeatureUsageService } from "@/server/admin/system/FeatureUsageService";
import { FunnelAnalyticsService } from "@/server/admin/analytics/FunnelAnalyticsService";
import { RetentionAnalyticsService } from "@/server/admin/analytics/RetentionAnalyticsService";

export class BusinessIntelligenceService {
  async generateReport(type: 'daily' | 'weekly' | 'monthly') {
    const executive = new ExecutiveAnalyticsService();
    const kpi = new KPIService();
    const engagement = new UserEngagementService();
    const feature = new FeatureUsageService();
    const funnel = new FunnelAnalyticsService();
    const retention = new RetentionAnalyticsService();

    const periodMap: Record<string, 'week' | 'month' | 'quarter' | 'year'> = { daily: 'week', weekly: 'week', monthly: 'month' };
    const trendDays = type === 'daily' ? 7 : type === 'weekly' ? 30 : 90;

    const [exec, kpiData, eng, feat, fun, ret, engTrend] = await Promise.all([
      executive.getExecutive(),
      kpi.getKPI(periodMap[type]),
      engagement.getEngagement(),
      feature.getFeatureUsage(),
      funnel.getFunnel(),
      retention.getRetention(),
      engagement.getEngagementTrend(trendDays),
    ]);

    return {
      reportType: type,
      generatedAt: new Date().toISOString(),
      summary: {
        platformHealth: exec.platformHealth,
        growthScore: exec.growthScore,
        engagementScore: exec.engagementScore,
        revenueScore: exec.revenueScore,
        retentionScore: exec.retentionScore,
      },
      kpi: kpiData,
      engagement: {
        dau: eng.dailyActiveUsers,
        wau: eng.weeklyActiveUsers,
        mau: eng.monthlyActiveUsers,
        totalUsers: eng.totalUsers,
        engagementScore: eng.engagementScore,
      },
      features: {
        mostUsed: feat.mostUsed.slice(0, 5),
        adoptionRate: feat.featureAdoption.slice(0, 5),
      },
      funnel: fun,
      retention: ret,
      trends: engTrend,
      recommendations: this.generateRecommendations(exec, kpiData),
    };
  }

  private generateRecommendations(exec: any, kpi: any): string[] {
    const recs: string[] = [];
    if (exec.engagementScore < 30) recs.push('Engagement rendah — perlu campaign re-engagement');
    if (exec.conversionRate < 5) recs.push('Conversion rate rendah — evaluasi pricing dan value proposition');
    if (exec.aiScore < 50) recs.push('AI Satisfaction rendah — evaluasi kualitas respon AI');
    if (kpi.userGrowth < 0) recs.push('Pertumbuhan user negatif — investigasi churn dan acquisition');
    if (exec.retentionScore < 40) recs.push('Retention rendah — tingkatkan onboarding dan early experience');
    if (recs.length === 0) recs.push('Semua metrik dalam batas sehat');
    return recs;
  }
}
