import { AIUsageRepository } from "@/server/shared/lib/AIUsageRepository";

export class AIUsageService {
  private repository: AIUsageRepository;

  constructor() {
    this.repository = new AIUsageRepository();
  }

  async trackUsage(userId: string, data: { feature: string; promptType?: string; inputLength?: number; outputLength?: number; tokens?: number }) {
    return this.repository.create({ userId, ...data });
  }

  async getUserUsage(userId: string) {
    return this.repository.findByUserId(userId);
  }

  async getTotalByFeature(userId: string, feature: string) {
    return this.repository.getTotalByFeature(userId, feature);
  }

  async getUsageLogs() {
    return this.repository.findAllWithUser();
  }
}
