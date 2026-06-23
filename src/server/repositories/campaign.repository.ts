import { BaseRepository } from './base.repository';
import { Campaign, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class CampaignRepository extends BaseRepository<Campaign, Prisma.CampaignUncheckedCreateInput, Prisma.CampaignUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.campaign);
  }

  async findActive() {
    const now = new Date();
    return this.prisma.campaign.findMany({
      where: { isActive: true, AND: [{ OR: [{ startDate: null }, { startDate: { lte: now } }] }, { OR: [{ endDate: null }, { endDate: { gte: now } }] }] },
      orderBy: { createdAt: 'desc' },
    });
  }
}
