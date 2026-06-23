import { TaskRepository, TaskFilter } from '../repositories/task.repository';
import { ProjectRepository } from '../repositories/project.repository';
import { AppError } from '../errors/app-error';
import prisma from '../lib/prisma';

export class TaskService {
  private repository: TaskRepository;
  private projectRepo: ProjectRepository;

  constructor() {
    this.repository = new TaskRepository();
    this.projectRepo = new ProjectRepository();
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

    return prisma.task.create({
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
  }

  async update(id: string, userId: string, data: any) {
    const { labelIds, ...rest } = data;
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;

    if (rest.projectId) {
      const project = await this.projectRepo.findByIdAndUser(rest.projectId, userId);
      if (!project) throw new AppError(404, 'Project not found');
    }

    return this.repository.updateWithLabels(id, userId, rest, labelIds);
  }

  async delete(id: string, userId: string) {
    const task = await this.repository.findByIdAndUser(id, userId);
    if (!task) return null;

    return this.repository.delete(id);
  }
}
