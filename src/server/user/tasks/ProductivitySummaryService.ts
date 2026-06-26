import prisma from "@/server/shared/database/Prisma";

export class ProductivitySummaryService {
  async getSummary(userId: string) {
    const now = new Date();

    const [tasks, projects, goals] = await Promise.all([
      prisma.task.findMany({ where: { userId } }),
      prisma.project.findMany({ where: { userId } }),
      prisma.goal.findMany({ where: { userId } }),
    ]);

    const totalTasks = tasks.length;
    const completedTasks = tasks.filter(t => t.status === 'DONE').length;
    const pendingTasks = tasks.filter(t => t.status === 'TODO' || t.status === 'IN_PROGRESS').length;
    const overdueTasks = tasks.filter(t => t.dueDate && t.dueDate < now && t.status !== 'DONE' && t.status !== 'CANCELLED').length;

    const activeProjects = projects.filter(p => p.status === 'ACTIVE' || p.status === 'PLANNING').length;
    const completedProjects = projects.filter(p => p.status === 'COMPLETED').length;

    const activeGoals = goals.filter(g => g.status === 'ACTIVE').length;
    const completedGoals = goals.filter(g => g.status === 'COMPLETED').length;

    const completionRate = totalTasks > 0 ? Math.round((completedTasks / totalTasks) * 100) : 0;

    return {
      totalTasks,
      completedTasks,
      pendingTasks,
      overdueTasks,
      activeProjects,
      completedProjects,
      activeGoals,
      completedGoals,
      completionRate,
    };
  }
}
