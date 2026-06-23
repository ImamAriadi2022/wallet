import { BaseRepository } from './base.repository';
import { UserSettings, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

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
