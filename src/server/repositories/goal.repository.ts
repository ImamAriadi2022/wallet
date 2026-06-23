import { BaseRepository } from './base.repository';
import { Goal, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class GoalRepository extends BaseRepository<Goal, Prisma.GoalCreateInput, Prisma.GoalUpdateInput> {
  constructor() {
    super(prisma, prisma.goal);
  }

  async findAllByUserId(userId: string) {
    return this.prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { milestones: { orderBy: { order: 'asc' } } },
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.goal.findFirst({
      where: { id, userId },
      include: { milestones: { orderBy: { order: 'asc' } } },
    });
  }
}
