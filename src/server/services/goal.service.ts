import { GoalRepository } from '../repositories/goal.repository';
import { NotificationGeneratorService } from './notification-generator.service';
import { FeatureAccessService } from './feature-access.service';

export class GoalService {
  private repository: GoalRepository;
  private notifGen: NotificationGeneratorService;
  private featureAccess: FeatureAccessService;

  constructor() {
    this.repository = new GoalRepository();
    this.notifGen = new NotificationGeneratorService();
    this.featureAccess = new FeatureAccessService();
  }

  async getAll(userId: string) {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    await this.featureAccess.enforceGoalLimit(userId);
    const result = await this.repository.create({ userId, ...data });
    await this.notifGen.goalCreated(userId, result.title, result.id);
    return result;
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    if (data.status === 'COMPLETED') {
      data.currentValue = data.targetValue || existing.targetValue;
    }

    const result = await this.repository.update(id, data);
    if (result && data.status === 'COMPLETED' && existing.status !== 'COMPLETED') {
      await this.notifGen.goalAchieved(userId, result.title, result.id);
    }
    return result;
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
