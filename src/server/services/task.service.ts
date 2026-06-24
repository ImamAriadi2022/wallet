import { TaskRepository, TaskFilter } from '../repositories/task.repository';
import { ProjectRepository } from '../repositories/project.repository';
import { AppError } from '../errors/app-error';
import { NotificationGeneratorService } from './notification-generator.service';
import prisma from '../lib/prisma';
import { AnalyticsTrackingService } from './analytics-tracking.service';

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

  async getAll(userId: string, filter: Partial<TaskFilter>) {
    return this.repository.findWithFilters({ userId, ...filter });
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    const { labelIds, ...rest } = data;

    if (rest.projectId) {
      const project = await this.projectRepo.findByIdAndUser(rest.projectId, userId);
      if (!project) throw new AppError(404, 'Project not found');
    }

    const result = await prisma.task.create({
      data: {
        userId,
        ...rest,
        ...(labelIds ? { labels: { connect: labelIds.map((id: string) => ({ id })) } } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        labels: { select: { id: true, name: true, color: true } },
      },
    });
    await this.notifGen.taskCreated(userId, result.title, result.id);
    await this.analytics.trackUserEvent(userId, 'TASK_CREATED', 'PRODUCTIVITY', { taskId: result.id, title: result.title });
    return result;
  }

  async update(id: string, userId: string, data: any) {
    const { labelIds, ...rest } = data;
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;

    if (rest.projectId) {
      const project = await this.projectRepo.findByIdAndUser(rest.projectId, userId);
      if (!project) throw new AppError(404, 'Project not found');
    }

    const result = await this.repository.updateWithLabels(id, userId, rest, labelIds);
    if (result && data.status === 'DONE' && task.status !== 'DONE') {
      await this.notifGen.taskCompleted(userId, result.title, result.id);
      await this.analytics.trackUserEvent(userId, 'TASK_COMPLETED', 'PRODUCTIVITY', { taskId: result.id, title: result.title });
    }
    return result;
  }

  async updateStatus(id: string, userId: string, status: string) {
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;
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
