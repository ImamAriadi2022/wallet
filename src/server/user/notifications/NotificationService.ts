import { NotificationRepository, NotificationFilter } from "@/server/user/notifications/NotificationRepository";
import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class NotificationService {
  private repository: NotificationRepository;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new NotificationRepository();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string, filters?: NotificationFilter & { unreadOnly?: boolean }) {
    const repoFilters: NotificationFilter = { ...filters };
    if (filters?.unreadOnly) {
      repoFilters.isRead = false;
      delete (repoFilters as any).unreadOnly;
    }
    return this.repository.findByUserId(userId, repoFilters);
  }

  async getUnread(userId: string) {
    return this.repository.findUnreadByUserId(userId);
  }

  async getById(id: string, userId: string) {
    const notification = await this.repository.findUnique({ where: { id } });
    if (!notification || notification.userId !== userId) throw new AppError(404, 'Notification not found');
    return notification;
  }

  async create(data: any) {
    const fiveMinAgo = new Date(Date.now() - 5 * 60 * 1000);
    const existing = await prisma.notification.findFirst({
      where: {
        userId: data.userId,
        type: data.type,
        title: data.title,
        createdAt: { gte: fiveMinAgo },
      },
      orderBy: { createdAt: 'desc' },
    });
    if (existing) {
      await prisma.notification.update({
        where: { id: existing.id },
        data: { createdAt: new Date() },
      });
      return existing;
    }

    return prisma.$transaction(async (tx) => {
      const notification = await tx.notification.create({ data });
      await tx.notificationDelivery.create({
        data: {
          notificationId: notification.id,
          channel: 'IN_APP',
          status: 'SENT',
          sentAt: new Date(),
        },
      });
      return notification;
    });
  }

  async markAsRead(id: string, userId: string) {
    await this.getById(id, userId);
    await this.analytics.trackUserEvent(userId, 'NOTIFICATION_OPENED', 'NOTIFICATION', { notificationId: id });
    return this.repository.markAsRead(id);
  }

  async markAllAsRead(userId: string) {
    return this.repository.markAllAsRead(userId);
  }

  async delete(id: string, userId: string) {
    await this.getById(id, userId);
    return this.repository.delete(id);
  }

  async countUnread(userId: string) {
    return this.repository.countUnread(userId);
  }
}
