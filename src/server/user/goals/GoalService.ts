import { GoalRepository } from "@/server/user/goals/GoalRepository";
import { NotificationGeneratorService } from "@/server/user/notifications/NotificationGeneratorService";
import { FeatureAccessService } from "@/server/admin/system/FeatureAccessService";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class GoalService {
  private repository: GoalRepository;
  private notifGen: NotificationGeneratorService;
  private featureAccess: FeatureAccessService;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new GoalRepository();
    this.notifGen = new NotificationGeneratorService();
    this.featureAccess = new FeatureAccessService();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string) {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    await this.featureAccess.enforceGoalLimit(userId);
    const result = await this.repository.create({ userId, ...data });
    await this.notifGen.goalCreated(userId, result.title, result.id);
    await this.analytics.trackUserEvent(userId, 'GOAL_CREATED', 'PRODUCTIVITY', { goalId: result.id, title: result.title });
    return result;
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    if (data.status === 'COMPLETED') {
      data.currentValue = data.targetValue || existing.targetValue;
    }

    const result = await this.repository.update(id, data);
    if (result && data.status === 'COMPLETED' && existing.status !== 'COMPLETED') {
      await this.notifGen.goalAchieved(userId, result.title, result.id);
      await this.analytics.trackUserEvent(userId, 'GOAL_COMPLETED', 'PRODUCTIVITY', { goalId: result.id, title: result.title });
    }
    return result;
  }

  async updateProgress(id: string, userId: string, amount: number) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    const newValue = Math.max(0, Math.min(existing.currentValue + amount, existing.targetValue));
    const result = await this.repository.update(id, { currentValue: newValue });
    if (result && newValue >= existing.targetValue && existing.status !== 'COMPLETED') {
      await this.repository.update(id, { status: 'COMPLETED' });
      await this.notifGen.goalAchieved(userId, result.title, result.id);
      await this.analytics.trackUserEvent(userId, 'GOAL_COMPLETED', 'PRODUCTIVITY', { goalId: result.id, title: result.title });
    }
    return result;
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
