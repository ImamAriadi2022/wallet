import { BaseRepository } from './base.repository';
import { AIQuota, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class AIQuotaRepository extends BaseRepository<AIQuota, Prisma.AIQuotaUncheckedCreateInput, Prisma.AIQuotaUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.aIQuota);
  }

  async findByUserId(userId: string) {
    return this.prisma.aIQuota.findUnique({ where: { userId } });
  }
}
