import { BaseRepository } from './base.repository';
import { AnnouncementRead, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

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
