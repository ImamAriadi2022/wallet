import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { AnnouncementRead, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class AnnouncementReadRepository extends BaseRepository<AnnouncementRead, Prisma.AnnouncementReadUncheckedCreateInput, Prisma.AnnouncementReadUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.announcementRead);
  }

  async findByUserAndAnnouncement(userId: string, announcementId: string) {
    return this.prisma.announcementRead.findUnique({
      where: { announcementId_userId: { announcementId, userId } },
    });
  }

  async markAsRead(announcementId: string, userId: string) {
    return this.prisma.announcementRead.create({
      data: { announcementId, userId },
    });
  }
}
