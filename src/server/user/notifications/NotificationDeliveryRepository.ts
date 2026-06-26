import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { NotificationDelivery, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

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
