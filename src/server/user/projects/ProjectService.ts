import { ProjectRepository } from "@/server/user/projects/ProjectRepository";
import { TaskRepository } from "@/server/user/tasks/TaskRepository";
import { NotificationGeneratorService } from "@/server/user/notifications/NotificationGeneratorService";
import { FeatureAccessService } from "@/server/admin/system/FeatureAccessService";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class ProjectService {
  private repository: ProjectRepository;
  private taskRepo: TaskRepository;
  private notifGen: NotificationGeneratorService;
  private featureAccess: FeatureAccessService;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new ProjectRepository();
    this.taskRepo = new TaskRepository();
    this.notifGen = new NotificationGeneratorService();
    this.featureAccess = new FeatureAccessService();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string) {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    await this.featureAccess.enforceProjectLimit(userId);
    const result = await this.repository.create({ userId, ...data });
    await this.notifGen.projectCreated(userId, result.name, result.id);
    await this.analytics.trackUserEvent(userId, 'PROJECT_CREATED', 'PRODUCTIVITY', { projectId: result.id, name: result.name });
    return result;
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    if (data.status === 'COMPLETED') {
      data.completedAt = new Date().toISOString();
    }

    const result = await this.repository.update(id, data);
    if (result && data.status === 'COMPLETED' && existing.status !== 'COMPLETED') {
      await this.notifGen.projectCompleted(userId, result.name, result.id);
      await this.analytics.trackUserEvent(userId, 'PROJECT_COMPLETED', 'PRODUCTIVITY', { projectId: result.id, name: result.name });
    }
    return result;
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
