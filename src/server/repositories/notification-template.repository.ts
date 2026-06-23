import { BaseRepository } from './base.repository';
import { NotificationTemplate, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class NotificationTemplateRepository extends BaseRepository<NotificationTemplate, Prisma.NotificationTemplateUncheckedCreateInput, Prisma.NotificationTemplateUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.notificationTemplate);
  }

  async findByKey(key: string) {
    return this.prisma.notificationTemplate.findUnique({ where: { key } });
  }
}
