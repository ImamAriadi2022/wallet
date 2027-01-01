import { prisma } from "@/server/shared/database/Prisma";
import { NotificationPreference, PrivacyPreference, Prisma } from '@prisma/client';

export class PrivacyRepository {
  async findNotificationPreferenceByUserId(userId: string): Promise<NotificationPreference | null> {
    return prisma.notificationPreference.findUnique({ where: { userId } });
  }

  async upsertNotificationPreference(userId: string, data: Partial<Prisma.NotificationPreferenceCreateInput>): Promise<NotificationPreference> {
    return prisma.notificationPreference.upsert({
      where: { userId },
      create: { userId, ...data } as any,
      update: data,
    });
  }

  async findPrivacyPreferenceByUserId(userId: string): Promise<PrivacyPreference | null> {
    return prisma.privacyPreference.findUnique({ where: { userId } });
  }

  async upsertPrivacyPreference(userId: string, data: Partial<Prisma.PrivacyPreferenceCreateInput>): Promise<PrivacyPreference> {
    return prisma.privacyPreference.upsert({
      where: { userId },
      create: { userId, ...data } as any,
      update: data,
    });
  }
}
