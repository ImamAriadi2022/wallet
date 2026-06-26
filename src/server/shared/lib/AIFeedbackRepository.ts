import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { AIFeedback, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class AIFeedbackRepository extends BaseRepository<AIFeedback, Prisma.AIFeedbackUncheckedCreateInput, Prisma.AIFeedbackUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.aIFeedback);
  }

  async findByUserId(userId: string) {
    return this.prisma.aIFeedback.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }
}
