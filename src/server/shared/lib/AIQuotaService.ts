import { AIQuotaRepository } from "@/server/shared/lib/AIQuotaRepository";
import { SubscriptionRepository } from "@/server/user/billing/SubscriptionRepository";
import { AppError } from "@/server/shared/errors/AppError";
import { NotificationGeneratorService } from "@/server/user/notifications/NotificationGeneratorService";
import prisma from "@/server/shared/database/Prisma";

export class AIQuotaService {
  private repository: AIQuotaRepository;
  private subscriptionRepo: SubscriptionRepository;
  private notifGen: NotificationGeneratorService;

  constructor() {
    this.repository = new AIQuotaRepository();
    this.subscriptionRepo = new SubscriptionRepository();
    this.notifGen = new NotificationGeneratorService();
  }

  async getOrCreateQuota(userId: string) {
    let quota = await this.repository.findByUserId(userId);
    if (!quota) {
      const sub = await this.subscriptionRepo.findByUserId(userId);
      const dailyLimit = sub?.plan?.dailyAIQuota ?? 3;
      quota = await this.repository.create({ userId, dailyLimit });
    }
    return this.resetQuotaIfNeeded(quota);
  }

  async checkQuota(userId: string) {
    const quota = await this.getOrCreateQuota(userId);
    const remaining = Math.max(0, quota.dailyLimit - quota.usedToday);
    const limit = quota.dailyLimit;
    if (remaining > 0 && remaining <= Math.ceil(limit * 0.2)) {
      await this.notifGen.aiQuotaLow(userId, remaining, limit);
    }
    return { allowed: quota.usedToday < quota.dailyLimit, remaining, limit };
  }

  async consumeQuota(userId: string) {
    const quota = await this.getOrCreateQuota(userId);
    if (quota.usedToday >= quota.dailyLimit) {
      throw new AppError(429, 'Daily AI quota exhausted');
    }
    return prisma.$transaction(async (tx) => {
      const current = await tx.aIQuota.findUnique({ where: { userId } });
      if (!current || current.usedToday >= current.dailyLimit) {
        throw new AppError(429, 'Daily AI quota exhausted');
      }
      return tx.aIQuota.update({
        where: { userId },
        data: { usedToday: current.usedToday + 1 },
      });
    });
  }

  async resetQuotaIfNeeded(quota: any) {
    const today = new Date();
    const lastReset = new Date(quota.lastResetDate);
    if (today.toDateString() !== lastReset.toDateString()) {
      const sub = await this.subscriptionRepo.findByUserId(quota.userId);
      const dailyLimit = sub?.plan?.dailyAIQuota ?? 3;
      const result = await this.repository.update(quota.id, { usedToday: 0, lastResetDate: today, dailyLimit } as any);
      await this.notifGen.aiQuotaReset(quota.userId, dailyLimit);
      return result;
    }
    return quota;
  }
}
