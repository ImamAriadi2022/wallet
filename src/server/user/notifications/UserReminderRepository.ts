import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { UserReminder, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class UserReminderRepository extends BaseRepository<UserReminder, Prisma.UserReminderUncheckedCreateInput, Prisma.UserReminderUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.userReminder);
  }

  async findByUserId(userId: string) {
    return this.prisma.userReminder.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByType(userId: string, type: string) {
    return this.prisma.userReminder.findMany({
      where: { userId, type },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findPending(userId: string) {
    const now = new Date();
    return this.prisma.userReminder.findMany({
      where: {
        userId,
        remindAt: { not: null, lte: now },
        dismissedAt: null,
        completedAt: null,
      },
      orderBy: { remindAt: 'asc' },
    });
  }
}
