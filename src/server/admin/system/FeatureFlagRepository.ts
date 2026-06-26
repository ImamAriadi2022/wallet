import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { FeatureFlag, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class FeatureFlagRepository extends BaseRepository<FeatureFlag, Prisma.FeatureFlagUncheckedCreateInput, Prisma.FeatureFlagUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.featureFlag);
  }

  async findByKey(key: string) {
    return this.prisma.featureFlag.findUnique({ where: { key } });
  }

  async findEnabled(key: string) {
    return this.prisma.featureFlag.findFirst({
      where: { key, isEnabled: true },
    });
  }
}
