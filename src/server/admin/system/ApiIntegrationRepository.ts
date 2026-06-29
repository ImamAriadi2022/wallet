import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { ApiIntegrationSetting, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class ApiIntegrationRepository extends BaseRepository<ApiIntegrationSetting, Prisma.ApiIntegrationSettingUncheckedCreateInput, Prisma.ApiIntegrationSettingUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.apiIntegrationSetting);
  }

  async findBySlot(slot: string) {
    return this.prisma.apiIntegrationSetting.findUnique({ where: { slot } });
  }
}
