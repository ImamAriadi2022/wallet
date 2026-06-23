import { SubscriptionRepository } from '../repositories/subscription.repository';
import { AIQuotaService } from './ai-quota.service';
import prisma from '../lib/prisma';

export class FeatureAccessService {
  private subscriptionRepo: SubscriptionRepository;
  private quotaService: AIQuotaService;

  constructor() {
    this.subscriptionRepo = new SubscriptionRepository();
    this.quotaService = new AIQuotaService();
  }

  async getUserPlanLimits(userId: string) {
    const sub = await this.subscriptionRepo.findByUserId(userId);
    if (!sub) {
      return { maxTeams: 1, maxProjects: 2, maxTrips: 2, maxGoals: 5, maxWishlist: 5, dailyAIQuota: 3 };
    }
    const plan = sub.plan;
    return {
      maxTeams: plan.maxTeams,
      maxProjects: plan.maxProjects,
      maxTrips: plan.maxTrips,
      maxGoals: plan.maxGoals,
      maxWishlist: plan.maxWishlist,
      dailyAIQuota: plan.dailyAIQuota,
    };
  }

  async canUseAI(userId: string) {
    const { allowed } = await this.quotaService.checkQuota(userId);
    return allowed;
  }

  async canCreateTeam(userId: string) {
    const { maxTeams } = await this.getUserPlanLimits(userId);
    const teams = await prisma.team.findMany({ where: { ownerId: userId }, select: { id: true } });
    return teams.length < maxTeams;
  }

  async canCreateTrip(userId: string) {
    const { maxTrips } = await this.getUserPlanLimits(userId);
    return maxTrips > 0;
  }

  async canCreateProject(userId: string) {
    const { maxProjects } = await this.getUserPlanLimits(userId);
    return maxProjects > 0;
  }
}
