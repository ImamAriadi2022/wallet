import { SettingsRepository } from "@/server/user/settings/SettingsRepository";
import { UserSettings } from '@prisma/client';

export class SettingsService {
  private repository: SettingsRepository;

  constructor() {
    this.repository = new SettingsRepository();
  }

  async getSettings(userId: string): Promise<UserSettings | null> {
    return this.repository.findByUserId(userId);
  }

  async updateSettings(userId: string, data: any): Promise<UserSettings> {
    return this.repository.upsert(userId, data);
  }
}
