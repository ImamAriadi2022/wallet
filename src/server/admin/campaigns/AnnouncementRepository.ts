import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Announcement, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class AnnouncementRepository extends BaseRepository<Announcement, Prisma.AnnouncementUncheckedCreateInput, Prisma.AnnouncementUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.announcement);
  }

  async findActive() {
    const now = new Date();
    return this.prisma.announcement.findMany({
      where: {
        isActive: true,
        AND: [
          { OR: [{ startDate: null }, { startDate: { lte: now } }] },
          { OR: [{ endDate: null }, { endDate: { gte: now } }] },
        ],
      },
      orderBy: { createdAt: 'desc' },
    });
  }
}
