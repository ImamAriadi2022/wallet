import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { WeddingEvent, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class WeddingEventRepository extends BaseRepository<WeddingEvent, Prisma.WeddingEventCreateInput, Prisma.WeddingEventUpdateInput> {
  constructor() {
    super(prisma, prisma.weddingEvent);
  }

  async findAllByUserId(userId: string): Promise<WeddingEvent[]> {
    return this.prisma.weddingEvent.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdAndUser(id: string, userId: string): Promise<WeddingEvent | null> {
    return this.prisma.weddingEvent.findFirst({
      where: { id, userId },
    });
  }
}
