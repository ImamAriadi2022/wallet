import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { AIUsage, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class AIUsageRepository extends BaseRepository<AIUsage, Prisma.AIUsageUncheckedCreateInput, Prisma.AIUsageUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.aIUsage);
  }

  async findByUserId(userId: string) {
    return this.prisma.aIUsage.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getTotalByFeature(userId: string, feature: string) {
    const result = await this.prisma.aIUsage.aggregate({
      where: { userId, feature },
      _count: { id: true },
      _sum: { tokens: true },
    });
    return { count: result._count.id, totalTokens: result._sum.tokens || 0 };
  }

  async findAllWithUser() {
    return this.prisma.aIUsage.findMany({
      include: { user: { select: { id: true, username: true, name: true, avatar: true } } },
      orderBy: { createdAt: 'desc' },
    });
  }
}
