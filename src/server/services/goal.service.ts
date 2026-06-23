import { GoalRepository } from '../repositories/goal.repository';
import { FeatureAccessService } from './feature-access.service';

export class GoalService {
  private repository: GoalRepository;
  private featureAccess: FeatureAccessService;

  constructor() {
    this.repository = new GoalRepository();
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
    return this.repository.create({ userId, ...data });
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    if (data.status === 'COMPLETED') {
      data.currentValue = data.targetValue || existing.targetValue;
    }

    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
