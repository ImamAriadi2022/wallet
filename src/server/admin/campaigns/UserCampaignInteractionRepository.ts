import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { UserCampaignInteraction, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class UserCampaignInteractionRepository extends BaseRepository<UserCampaignInteraction, Prisma.UserCampaignInteractionUncheckedCreateInput, Prisma.UserCampaignInteractionUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.userCampaignInteraction);
  }

  async findByUserAndCampaign(userId: string, campaignId: string) {
    return this.prisma.userCampaignInteraction.findUnique({
      where: { campaignId_userId: { campaignId, userId } },
    });
  }

  async findByUserId(userId: string) {
    return this.prisma.userCampaignInteraction.findMany({
      where: { userId },
    });
  }

  async upsertInteraction(userId: string, campaignId: string, status: string) {
    const now = new Date();
    const data = {
      status,
      remindedAt: status === "REMIND_LATER" ? now : null,
      dismissedAt: status === "DISMISSED" ? now : null,
      completedAt: status === "COMPLETED" ? now : null,
    };

    const existing = await this.findByUserAndCampaign(userId, campaignId);
    if (existing) {
      return this.prisma.userCampaignInteraction.update({
        where: { id: existing.id },
        data: {
          status,
          remindedAt: status === "REMIND_LATER" ? now : existing.remindedAt,
          dismissedAt: status === "DISMISSED" ? now : existing.dismissedAt,
          completedAt: status === "COMPLETED" ? now : existing.completedAt,
        },
      });
    }

    return this.prisma.userCampaignInteraction.create({
      data: {
        userId,
        campaignId,
        ...data,
      },
    });
  }
}
