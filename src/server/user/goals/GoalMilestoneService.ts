import { GoalMilestoneRepository } from "@/server/user/goals/GoalMilestoneRepository";
import { GoalRepository } from "@/server/user/goals/GoalRepository";
import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";

export class GoalMilestoneService {
  private repository: GoalMilestoneRepository;
  private goalRepo: GoalRepository;

  constructor() {
    this.repository = new GoalMilestoneRepository();
    this.goalRepo = new GoalRepository();
  }

  async getAllByGoal(goalId: string, userId: string) {
    const goal = await this.goalRepo.findByIdAndUser(goalId, userId);
    if (!goal) throw new AppError(404, 'Goal not found');
    return this.repository.findByGoalIdAndUser(goalId, userId);
  }

  async getById(id: string, goalId: string) {
    return this.repository.findByIdAndGoal(id, goalId);
  }

  async create(goalId: string, userId: string, data: any) {
    const goal = await this.goalRepo.findByIdAndUser(goalId, userId);
    if (!goal) throw new AppError(404, 'Goal not found');

    const maxOrder = await this.repository.findMaxOrder(goalId);
    const order = data.order ?? (maxOrder !== null ? maxOrder + 1 : 0);

    return prisma.goalMilestone.create({
      data: { goalId, ...data, order },
    });
  }

  async update(id: string, goalId: string, userId: string, data: any) {
    const goal = await this.goalRepo.findByIdAndUser(goalId, userId);
    if (!goal) throw new AppError(404, 'Goal not found');

    const milestone = await this.repository.findByIdAndGoal(id, goalId);
    if (!milestone) return null;

    const updateData: any = { ...data };
    if (data.isCompleted === true) {
      updateData.completedAt = new Date().toISOString();
    } else if (data.isCompleted === false) {
      updateData.completedAt = null;
    }

    return this.repository.update(id, updateData);
  }

  async toggle(id: string, goalId: string, userId: string) {
    const goal = await this.goalRepo.findByIdAndUser(goalId, userId);
    if (!goal) throw new AppError(404, 'Goal not found');
    const milestone = await this.repository.findByIdAndGoal(id, goalId);
    if (!milestone) return null;
    const newCompleted = !milestone.isCompleted;
    const updateData: any = { isCompleted: newCompleted };
    if (newCompleted) {
      updateData.completedAt = new Date().toISOString();
    } else {
      updateData.completedAt = null;
    }
    return this.repository.update(id, updateData);
  }

  async delete(id: string, goalId: string, userId: string) {
    const goal = await this.goalRepo.findByIdAndUser(goalId, userId);
    if (!goal) throw new AppError(404, 'Goal not found');

    const milestone = await this.repository.findByIdAndGoal(id, goalId);
    if (!milestone) return null;

    return this.repository.delete(id);
  }
}
