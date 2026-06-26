import { SubscriptionRepository } from "@/server/user/billing/SubscriptionRepository";
import { AIQuotaService } from "@/server/shared/lib/AIQuotaService";
import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";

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

  async canCreateGoal(userId: string) {
    const { maxGoals } = await this.getUserPlanLimits(userId);
    return maxGoals > 0;
  }

  async canCreateWishlist(userId: string) {
    const { maxWishlist } = await this.getUserPlanLimits(userId);
    return maxWishlist > 0;
  }

  // Enforcement methods (throw on limit reached)
  async enforceProjectLimit(userId: string) {
    const { maxProjects } = await this.getUserPlanLimits(userId);
    const count = await prisma.project.count({ where: { userId } });
    if (count >= maxProjects) {
      throw new AppError(403, `Project limit reached (${maxProjects}). Upgrade your plan to create more projects.`);
    }
  }

  async enforceGoalLimit(userId: string) {
    const { maxGoals } = await this.getUserPlanLimits(userId);
    const count = await prisma.goal.count({ where: { userId, status: { not: 'COMPLETED' } } });
    if (count >= maxGoals) {
      throw new AppError(403, `Active goal limit reached (${maxGoals}). Complete some goals or upgrade your plan.`);
    }
  }

  async enforceTripLimit(userId: string) {
    const { maxTrips } = await this.getUserPlanLimits(userId);
    const count = await prisma.trip.count({ where: { userId, status: { notIn: ['COMPLETED', 'ARCHIVED'] } } });
    if (count >= maxTrips) {
      throw new AppError(403, `Active trip limit reached (${maxTrips}). Complete some trips or upgrade your plan.`);
    }
  }

  async enforceWishlistLimit(userId: string) {
    const { maxWishlist } = await this.getUserPlanLimits(userId);
    const count = await prisma.wishlist.count({ where: { userId, status: { notIn: ['PURCHASED', 'ARCHIVED'] } } });
    if (count >= maxWishlist) {
      throw new AppError(403, `Wishlist item limit reached (${maxWishlist}). Purchase some items or upgrade your plan.`);
    }
  }

  async enforceTeamLimit(userId: string) {
    const { maxTeams } = await this.getUserPlanLimits(userId);
    const count = await prisma.team.count({ where: { ownerId: userId, isActive: true } });
    if (count >= maxTeams) {
      throw new AppError(403, `Team limit reached (${maxTeams}). Deactivate some teams or upgrade your plan.`);
    }
  }
}
