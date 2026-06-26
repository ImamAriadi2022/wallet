import { PrivacyRepository } from "@/server/user/settings/PrivacyRepository";
import { AIConsent, NotificationPreference, PrivacyPreference } from '@prisma/client';

export class PrivacyService {
  private repository: PrivacyRepository;

  constructor() {
    this.repository = new PrivacyRepository();
  }

  async getAIConsent(userId: string): Promise<AIConsent | null> {
    return this.repository.findAIConsentByUserId(userId);
  }

  async updateAIConsent(userId: string, data: any): Promise<AIConsent> {
    return this.repository.upsertAIConsent(userId, data);
  }

  async getNotificationPreference(userId: string): Promise<NotificationPreference | null> {
    return this.repository.findNotificationPreferenceByUserId(userId);
  }

  async updateNotificationPreference(userId: string, data: any): Promise<NotificationPreference> {
    return this.repository.upsertNotificationPreference(userId, data);
  }

  async getPrivacyPreference(userId: string): Promise<PrivacyPreference | null> {
    return this.repository.findPrivacyPreferenceByUserId(userId);
  }

  async updatePrivacyPreference(userId: string, data: any): Promise<PrivacyPreference> {
    return this.repository.upsertPrivacyPreference(userId, data);
  }
}
