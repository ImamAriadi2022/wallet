import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { AIQuota, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class AIQuotaRepository extends BaseRepository<AIQuota, Prisma.AIQuotaUncheckedCreateInput, Prisma.AIQuotaUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.aIQuota);
  }

  async findByUserId(userId: string) {
    return this.prisma.aIQuota.findUnique({ where: { userId } });
  }
}
