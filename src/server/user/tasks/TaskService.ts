import { TaskRepository, TaskFilter } from "@/server/user/tasks/TaskRepository";
import { ProjectRepository } from "@/server/user/projects/ProjectRepository";
import { AppError } from "@/server/shared/errors/AppError";
import { NotificationGeneratorService } from "@/server/user/notifications/NotificationGeneratorService";
import prisma from "@/server/shared/database/Prisma";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class TaskService {
  private repository: TaskRepository;
  private projectRepo: ProjectRepository;
  private notifGen: NotificationGeneratorService;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new TaskRepository();
    this.projectRepo = new ProjectRepository();
    this.notifGen = new NotificationGeneratorService();
    this.analytics = new AnalyticsTrackingService();
  }

  private async resolveLabels(userId: string, labelNames?: string[], labelIds?: string[]): Promise<string[]> {
    const resolvedIds: string[] = labelIds ? [...labelIds] : [];
    if (labelNames && labelNames.length > 0) {
      for (const name of labelNames) {
        const trimmedName = name.trim();
        if (!trimmedName) continue;
        let label = await prisma.taskLabel.findFirst({
          where: {
            userId,
            name: {
              equals: trimmedName
            }
          }
        });
        if (!label) {
          label = await prisma.taskLabel.create({
            data: {
              userId,
              name: trimmedName,
              color: '#6366f1'
            }
          });
        }
        if (!resolvedIds.includes(label.id)) {
          resolvedIds.push(label.id);
        }
      }
    }
    return resolvedIds;
  }

  async getAll(userId: string, filter: Partial<TaskFilter>) {
    const result = await this.repository.findWithFilters({ userId, ...filter });
    return result;
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    const { labelIds, labels, checklist, ...rest } = data;

    if (rest.projectId) {
      const project = await this.projectRepo.findByIdAndUser(rest.projectId, userId);
      if (!project) throw new AppError(404, 'Project not found');
    }

    const resolvedIds = await this.resolveLabels(userId, labels, labelIds);

    const result = await prisma.task.create({
      data: {
        userId,
        ...rest,
        ...(resolvedIds.length > 0 ? { labels: { connect: resolvedIds.map((id: string) => ({ id })) } } : {}),
        ...(checklist && checklist.length > 0 ? {
          checklist: {
            create: checklist.map((item: any) => ({ title: item.title, isDone: item.isDone || false }))
          }
        } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        labels: { select: { id: true, name: true, color: true } },
        assignee: { select: { id: true, name: true, username: true, avatar: true } },
        checklist: true,
      },
    });
    await this.notifGen.taskCreated(userId, result.title, result.id);
    await this.analytics.trackUserEvent(userId, 'TASK_CREATED', 'PRODUCTIVITY', { taskId: result.id, title: result.title });
    return result;
  }

  async update(id: string, userId: string, data: any) {
    const { labelIds, labels, checklist, ...rest } = data;
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;

    let teamOwnerId: string | null = null;
    if (task.teamId) {
      const team = await prisma.team.findUnique({ where: { id: task.teamId } });
      if (team) teamOwnerId = team.ownerId;
    }

    const isOwner = task.userId === userId || (teamOwnerId && teamOwnerId === userId);
    const isAssignee = task.assigneeId === userId;

    const hasDetailChanges = rest.title !== undefined || 
                             rest.description !== undefined || 
                             rest.priority !== undefined || 
                             rest.dueDate !== undefined || 
                             rest.assigneeId !== undefined || 
                             rest.projectId !== undefined || 
                             labelIds !== undefined || 
                             labels !== undefined;

    const hasProgressChanges = rest.status !== undefined || checklist !== undefined;

    if (hasDetailChanges && !isOwner) {
      throw new AppError(403, 'Hanya owner tim atau pembuat tugas yang dapat mengubah rincian tugas ini');
    }

    if (hasProgressChanges) {
      const canEditProgress = isAssignee || (!task.assigneeId && isOwner);
      if (!canEditProgress) {
        throw new AppError(403, 'Hanya penanggung jawab tugas ini yang dapat mengubah progres');
      }
    }

    if (rest.projectId) {
      const project = await this.projectRepo.findByIdAndUser(rest.projectId, userId);
      if (!project) throw new AppError(404, 'Project not found');
    }

    const hasLabelChanges = labelIds !== undefined || labels !== undefined;
    const resolvedIds = hasLabelChanges ? await this.resolveLabels(userId, labels, labelIds) : undefined;

    if (checklist !== undefined) {
      await prisma.taskChecklistItem.deleteMany({
        where: { taskId: id }
      });
      const validItems = checklist.filter((item: any) => item?.title && String(item.title).trim().length > 0);
      if (validItems.length > 0) {
        await prisma.taskChecklistItem.createMany({
          data: validItems.map((item: any) => ({
            taskId: id,
            title: String(item.title).trim(),
            isDone: Boolean(item.isDone),
          }))
        });
      }
    }

    const result = await this.repository.updateWithLabels(id, userId, rest, resolvedIds);
    if (result && data.status === 'DONE' && task.status !== 'DONE') {
      await this.notifGen.taskCompleted(userId, result.title, result.id);
      await this.analytics.trackUserEvent(userId, 'TASK_COMPLETED', 'PRODUCTIVITY', { taskId: result.id, title: result.title });
    }
    return result;
  }

  async updateStatus(id: string, userId: string, status: string) {
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;

    let teamOwnerId: string | null = null;
    if (task.teamId) {
      const team = await prisma.team.findUnique({ where: { id: task.teamId } });
      if (team) teamOwnerId = team.ownerId;
    }

    const isOwner = task.userId === userId || (teamOwnerId && teamOwnerId === userId);
    const isAssignee = task.assigneeId === userId;
    // Allow: owner, assignee, or any team member who can see the task (no assignee set)
    const canEditProgress = isOwner || isAssignee || !task.assigneeId;
    if (!canEditProgress) {
      throw new AppError(403, 'Hanya penanggung jawab tugas ini yang dapat mengubah status progres');
    }

    const result = await this.repository.update(id, { status });
    if (result && status === 'DONE' && task.status !== 'DONE') {
      await this.notifGen.taskCompleted(userId, result.title, result.id);
      await this.analytics.trackUserEvent(userId, 'TASK_COMPLETED', 'PRODUCTIVITY', { taskId: result.id, title: result.title });
    }
    return result;
  }

  async delete(id: string, userId: string) {
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;

    await this.analytics.trackUserEvent(userId, 'TASK_DELETED', 'PRODUCTIVITY', { taskId: id, title: task.title });
    return this.repository.delete(id);
  }
}
