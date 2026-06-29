import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Holding, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class HoldingRepository extends BaseRepository<Holding, Prisma.HoldingCreateInput, Prisma.HoldingUpdateInput> {
  constructor() {
    super(prisma, prisma.holding);
  }

  async findAllByUserId(userId: string): Promise<Holding[]> {
    return this.prisma.holding.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdAndUser(id: string, userId: string): Promise<Holding | null> {
    return this.prisma.holding.findFirst({
      where: { id, userId },
    });
  }
}
