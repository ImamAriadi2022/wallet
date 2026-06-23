import { BaseRepository } from './base.repository';
import { AIFeedback, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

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
