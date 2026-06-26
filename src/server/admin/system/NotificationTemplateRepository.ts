import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { NotificationTemplate, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class NotificationTemplateRepository extends BaseRepository<NotificationTemplate, Prisma.NotificationTemplateUncheckedCreateInput, Prisma.NotificationTemplateUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.notificationTemplate);
  }

  async findByKey(key: string) {
    return this.prisma.notificationTemplate.findUnique({ where: { key } });
  }
}
