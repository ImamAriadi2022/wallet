import prisma from "@/server/shared/database/Prisma";

export class ProductivityAnalyticsService {
  async getProductivity(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [totalTasks, completedTasks, cancelledTasks, totalGoals, completedGoals, totalProjects, completedProjects] = await Promise.all([
      prisma.task.count(where),
      prisma.task.count({ where: { ...where, status: 'DONE' } }),
      prisma.task.count({ where: { ...where, status: 'CANCELLED' } }),
      prisma.goal.count(where),
      prisma.goal.count({ where: { ...where, status: 'COMPLETED' } }),
      prisma.project.count(where),
      prisma.project.count({ where: { ...where, status: 'COMPLETED' } }),
    ]);

    const taskCompletionRate = totalTasks > 0 ? parseFloat(((completedTasks / totalTasks) * 100).toFixed(1)) : 0;
    const goalAchievementRate = totalGoals > 0 ? parseFloat(((completedGoals / totalGoals) * 100).toFixed(1)) : 0;
    const projectCompletionRate = totalProjects > 0 ? parseFloat(((completedProjects / totalProjects) * 100).toFixed(1)) : 0;
    const avgProductivityScore = parseFloat(((taskCompletionRate * 0.4 + goalAchievementRate * 0.35 + projectCompletionRate * 0.25)).toFixed(1));

    return {
      totalTasks, completedTasks, cancelledTasks, taskCompletionRate,
      totalGoals, completedGoals, goalAchievementRate,
      totalProjects, completedProjects, projectCompletionRate,
      avgProductivityScore,
    };
  }

  async getTaskTrend(days = 30) {
    const trend = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date); dayEnd.setHours(23, 59, 59, 999);
      
      const [created, completed] = await Promise.all([
        prisma.task.count({ where: { createdAt: { gte: dayStart, lte: dayEnd } } }),
        prisma.task.count({ where: { completedAt: { gte: dayStart, lte: dayEnd } } }),
      ]);
      trend.push({ date: dayStart.toISOString().split('T')[0], created, completed });
    }
    return trend;
  }

  async getGoalTrend(days = 30) {
    const trend = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date); dayEnd.setHours(23, 59, 59, 999);
      
      const [created, completed] = await Promise.all([
        prisma.goal.count({ where: { createdAt: { gte: dayStart, lte: dayEnd } } }),
        prisma.goal.count({ where: { status: 'COMPLETED', updatedAt: { gte: dayStart, lte: dayEnd } } }),
      ]);
      trend.push({ date: dayStart.toISOString().split('T')[0], created, completed });
    }
    return trend;
  }
}
