import { ProjectRepository } from '../repositories/project.repository';
import { TaskRepository } from '../repositories/task.repository';
import { FeatureAccessService } from './feature-access.service';

export class ProjectService {
  private repository: ProjectRepository;
  private taskRepo: TaskRepository;
  private featureAccess: FeatureAccessService;

  constructor() {
    this.repository = new ProjectRepository();
    this.taskRepo = new TaskRepository();
    this.featureAccess = new FeatureAccessService();
  }

  async getAll(userId: string) {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    await this.featureAccess.enforceProjectLimit(userId);
    return this.repository.create({ userId, ...data });
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    if (data.status === 'COMPLETED') {
      data.completedAt = new Date().toISOString();
    }

    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }

  async getTasksByProject(projectId: string, userId: string, filter: any) {
    return this.taskRepo.findWithFilters({ userId, projectId, ...filter });
  }
}
