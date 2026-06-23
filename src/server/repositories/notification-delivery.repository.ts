import { BaseRepository } from './base.repository';
import { NotificationDelivery, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class NotificationDeliveryRepository extends BaseRepository<NotificationDelivery, Prisma.NotificationDeliveryUncheckedCreateInput, Prisma.NotificationDeliveryUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.notificationDelivery);
  }

  async findByNotificationId(notificationId: string) {
    return this.prisma.notificationDelivery.findMany({
      where: { notificationId },
    });
  }
}
