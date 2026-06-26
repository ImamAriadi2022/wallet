import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Notification, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export interface NotificationFilter {
  page?: number;
  limit?: number;
  category?: string;
  isRead?: boolean;
  priority?: string;
  startDate?: string;
  endDate?: string;
}

export class NotificationRepository extends BaseRepository<Notification, Prisma.NotificationUncheckedCreateInput, Prisma.NotificationUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.notification);
  }

  async findByUserId(userId: string, filters: NotificationFilter = {}) {
    const { page = 1, limit = 10, category, isRead, priority, startDate, endDate } = filters;

    const where: any = { userId };

    if (category) where.category = category;
    if (isRead !== undefined) where.isRead = isRead;
    if (priority) where.priority = priority;
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = new Date(startDate);
      if (endDate) where.createdAt.lte = new Date(endDate);
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.notification.findMany({
        where,
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.notification.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findUnreadByUserId(userId: string) {
    return this.prisma.notification.findMany({
      where: { userId, isRead: false },
      orderBy: { createdAt: 'desc' },
    });
  }

  async markAsRead(id: string) {
    return this.prisma.notification.update({
      where: { id },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async markAllAsRead(userId: string) {
    return this.prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true, readAt: new Date() },
    });
  }

  async countUnread(userId: string): Promise<number> {
    return this.prisma.notification.count({
      where: { userId, isRead: false },
    });
  }
}
