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

  private mapStatusToBackend(status?: string): string | undefined {
    if (!status) return status;
    const mapping: Record<string, string> = {
      'Backlog': 'TODO',
      'Todo': 'TODO',
      'In Progress': 'IN_PROGRESS',
      'Review': 'REVIEW',
      'Done': 'DONE',
    };
    return mapping[status] || status.toUpperCase();
  }

  private mapTaskOutput(task: any): any {
    if (!task) return task;
    const mapped = { ...task };
    const mapping: Record<string, string> = {
      'TODO': 'Todo',
      'IN_PROGRESS': 'In Progress',
      'REVIEW': 'Review',
      'DONE': 'Done',
    };
    mapped.status = mapping[task.status] || 'Todo';
    if (task.labels && Array.isArray(task.labels)) {
      mapped.labels = task.labels.map((l: any) => typeof l === 'string' ? l : l.name);
    } else {
      mapped.labels = [];
    }
    return mapped;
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
    // Map status filter to backend casing if it exists
    if (filter.status) {
      filter.status = this.mapStatusToBackend(filter.status);
    }
    const result = await this.repository.findWithFilters({ userId, ...filter });
    return {
      ...result,
      data: result.data.map(item => this.mapTaskOutput(item))
    };
  }

  async getById(id: string, userId: string) {
    const task = await this.repository.findByIdAndUser(id, userId);
    return this.mapTaskOutput(task);
  }

  async create(userId: string, data: any) {
    const { labelIds, labels, ...rest } = data;

    if (rest.projectId) {
      const project = await this.projectRepo.findByIdAndUser(rest.projectId, userId);
      if (!project) throw new AppError(404, 'Project not found');
    }

    if (rest.status) {
      rest.status = this.mapStatusToBackend(rest.status);
    }

    const resolvedIds = await this.resolveLabels(userId, labels, labelIds);

    const result = await prisma.task.create({
      data: {
        userId,
        ...rest,
        ...(resolvedIds.length > 0 ? { labels: { connect: resolvedIds.map((id: string) => ({ id })) } } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        labels: { select: { id: true, name: true, color: true } },
      },
    });
    await this.notifGen.taskCreated(userId, result.title, result.id);
    await this.analytics.trackUserEvent(userId, 'TASK_CREATED', 'PRODUCTIVITY', { taskId: result.id, title: result.title });
    return this.mapTaskOutput(result);
  }

  async update(id: string, userId: string, data: any) {
    const { labelIds, labels, ...rest } = data;
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;

    if (rest.projectId) {
      const project = await this.projectRepo.findByIdAndUser(rest.projectId, userId);
      if (!project) throw new AppError(404, 'Project not found');
    }

    if (rest.status) {
      rest.status = this.mapStatusToBackend(rest.status);
    }

    const resolvedIds = await this.resolveLabels(userId, labels, labelIds);

    const result = await this.repository.updateWithLabels(id, userId, rest, resolvedIds);
    if (result && data.status === 'DONE' && task.status !== 'DONE') {
      await this.notifGen.taskCompleted(userId, result.title, result.id);
      await this.analytics.trackUserEvent(userId, 'TASK_COMPLETED', 'PRODUCTIVITY', { taskId: result.id, title: result.title });
    }
    return this.mapTaskOutput(result);
  }

  async updateStatus(id: string, userId: string, status: string) {
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;
    const backendStatus = this.mapStatusToBackend(status) || 'TODO';
    const result = await this.repository.update(id, { status: backendStatus });
    if (result && backendStatus === 'DONE' && task.status !== 'DONE') {
      await this.notifGen.taskCompleted(userId, result.title, result.id);
      await this.analytics.trackUserEvent(userId, 'TASK_COMPLETED', 'PRODUCTIVITY', { taskId: result.id, title: result.title });
    }
    return this.mapTaskOutput(result);
  }

  async delete(id: string, userId: string) {
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;

    await this.analytics.trackUserEvent(userId, 'TASK_DELETED', 'PRODUCTIVITY', { taskId: id, title: task.title });
    const result = await this.repository.delete(id);
    return this.mapTaskOutput(result);
  }
}
