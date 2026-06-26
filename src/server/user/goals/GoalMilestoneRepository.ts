import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { GoalMilestone, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class GoalMilestoneRepository extends BaseRepository<GoalMilestone, Prisma.GoalMilestoneCreateInput, Prisma.GoalMilestoneUpdateInput> {
  constructor() {
    super(prisma, prisma.goalMilestone);
  }

  async findByGoalIdAndUser(goalId: string, userId: string) {
    const goal = await prisma.goal.findFirst({ where: { id: goalId, userId } });
    if (!goal) return null;
    return this.prisma.goalMilestone.findMany({
      where: { goalId },
      orderBy: { order: 'asc' },
    });
  }

  async findByIdAndGoal(id: string, goalId: string) {
    return this.prisma.goalMilestone.findFirst({
      where: { id, goalId },
    });
  }

  async findMaxOrder(goalId: string): Promise<number | null> {
    const result = await this.prisma.goalMilestone.aggregate({
      where: { goalId },
      _max: { order: true },
    });
    return result._max.order;
  }
}
