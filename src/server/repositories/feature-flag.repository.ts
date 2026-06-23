import { BaseRepository } from './base.repository';
import { FeatureFlag, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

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
