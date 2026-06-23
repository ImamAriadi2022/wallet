import { AIQuotaRepository } from '../repositories/ai-quota.repository';
import { SubscriptionRepository } from '../repositories/subscription.repository';
import { AppError } from '../errors/app-error';
import prisma from '../lib/prisma';

export class AIQuotaService {
  private repository: AIQuotaRepository;
  private subscriptionRepo: SubscriptionRepository;

  constructor() {
    this.repository = new AIQuotaRepository();
    this.subscriptionRepo = new SubscriptionRepository();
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
    return { allowed: quota.usedToday < quota.dailyLimit, remaining: Math.max(0, quota.dailyLimit - quota.usedToday), limit: quota.dailyLimit };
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
      return this.repository.update(quota.id, { usedToday: 0, lastResetDate: today, dailyLimit } as any);
    }
    return quota;
  }
}
