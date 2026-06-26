import prisma from "@/server/shared/database/Prisma";

export class NotificationRetentionService {
  private retentionDays: number;

  constructor(retentionDays: number = 180) {
    this.retentionDays = retentionDays;
  }

  async getCleanupCandidates() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionDays);

    const oldNotifications = await prisma.notification.findMany({
      where: {
        createdAt: { lt: cutoffDate },
      },
      select: {
        id: true,
        userId: true,
        title: true,
        type: true,
        createdAt: true,
        isRead: true,
      },
      orderBy: { createdAt: 'asc' },
      take: 1000,
    });

    return {
      cutoffDate,
      retentionDays: this.retentionDays,
      totalCandidates: oldNotifications.length,
      candidates: oldNotifications,
    };
  }

  async archiveOldNotifications() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionDays);

    // For now, "archive" means mark read notifications older than cutoff as eligible for deletion
    // We don't actually delete - just report
    const result = await prisma.notification.findMany({
      where: {
        createdAt: { lt: cutoffDate },
        isRead: true,
      },
      select: { id: true },
    });

    return {
      archivedCount: result.length,
      cutoffDate,
      message: `${result.length} read notifications older than ${this.retentionDays} days are ready for cleanup.`,
    };
  }

  async deleteArchivedNotifications() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionDays);

    // Delete deliveries first (foreign key constraint)
    const oldReadNotifs = await prisma.notification.findMany({
      where: {
        createdAt: { lt: cutoffDate },
        isRead: true,
      },
      select: { id: true },
    });

    const ids = oldReadNotifs.map(n => n.id);
    if (ids.length === 0) return { deletedCount: 0 };

    await prisma.notificationDelivery.deleteMany({
      where: { notificationId: { in: ids } },
    });

    const result = await prisma.notification.deleteMany({
      where: { id: { in: ids } },
    });

    return {
      deletedCount: result.count,
      cutoffDate,
      message: `Deleted ${result.count} old notifications.`,
    };
  }

  async getRetentionStats() {
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - this.retentionDays);

    const [totalNotifications, oldNotifications, oldReadNotifications] = await Promise.all([
      prisma.notification.count(),
      prisma.notification.count({ where: { createdAt: { lt: cutoffDate } } }),
      prisma.notification.count({ where: { createdAt: { lt: cutoffDate }, isRead: true } }),
    ]);

    return {
      totalNotifications,
      retentionDays: this.retentionDays,
      cutoffDate,
      oldNotifications,
      oldReadNotifications,
      cleanupReady: oldReadNotifications,
      retentionRate: totalNotifications > 0 ? parseFloat((((totalNotifications - oldNotifications) / totalNotifications) * 100).toFixed(1)) : 100,
    };
  }
}
