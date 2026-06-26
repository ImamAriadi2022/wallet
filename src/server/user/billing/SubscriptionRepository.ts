import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Subscription, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class SubscriptionRepository extends BaseRepository<Subscription, Prisma.SubscriptionUncheckedCreateInput, Prisma.SubscriptionUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.subscription);
  }

  async findByUserId(userId: string) {
    return this.prisma.subscription.findUnique({
      where: { userId },
      include: { plan: true },
    });
  }

  async findAllWithUserAndPlan() {
    return this.prisma.subscription.findMany({
      include: { user: true, plan: true },
      orderBy: { createdAt: 'desc' },
    });
  }
}
