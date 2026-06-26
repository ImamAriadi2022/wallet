import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Feedback, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class FeedbackRepository extends BaseRepository<Feedback, Prisma.FeedbackUncheckedCreateInput, Prisma.FeedbackUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.feedback);
  }

  async findByUserId(userId: string) {
    return this.prisma.feedback.findMany({ where: { userId }, orderBy: { createdAt: 'desc' } });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.feedback.findFirst({ where: { id, userId } });
  }

  async findAllAdmin() {
    return this.prisma.feedback.findMany({
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, username: true, name: true, avatar: true } } },
    });
  }
}
