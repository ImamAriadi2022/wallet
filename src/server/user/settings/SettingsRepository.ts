import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { UserSettings, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class SettingsRepository extends BaseRepository<UserSettings, Prisma.UserSettingsCreateInput, Prisma.UserSettingsUpdateInput> {
  constructor() {
    super(prisma, prisma.userSettings);
  }

  async findByUserId(userId: string): Promise<UserSettings | null> {
    return this.prisma.userSettings.findUnique({
      where: { userId },
    });
  }

  async upsert(userId: string, data: Prisma.UserSettingsUpdateInput): Promise<UserSettings> {
    return this.prisma.userSettings.upsert({
      where: { userId },
      create: { userId, ...data } as any,
      update: data,
    });
  }
}
