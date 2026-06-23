import prisma from '../lib/prisma';

export class CommunicationAnalyticsService {
  async getAnalytics() {
    const [
      totalNotifications,
      unreadNotifications,
      announcementsPublished,
      totalAnnouncementReads,
      reminderCompletionCount,
      reminderDismissCount,
      totalReminders,
      topCategories,
    ] = await Promise.all([
      prisma.notification.count(),
      prisma.notification.count({ where: { isRead: false } }),
      prisma.announcement.count(),
      prisma.announcementRead.count(),
      prisma.userReminder.count({ where: { completedAt: { not: null } } }),
      prisma.userReminder.count({ where: { dismissedAt: { not: null } } }),
      prisma.userReminder.count(),
      prisma.notification.groupBy({
        by: ['category'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      }),
    ]);

    const readNotifications = totalNotifications - unreadNotifications;
    const readRate = totalNotifications > 0 ? parseFloat(((readNotifications / totalNotifications) * 100).toFixed(1)) : 0;
    const announcementReadRate = announcementsPublished > 0 ? parseFloat(((totalAnnouncementReads / announcementsPublished) * 100).toFixed(1)) : 0;
    const reminderCompletionRate = totalReminders > 0 ? parseFloat(((reminderCompletionCount / totalReminders) * 100).toFixed(1)) : 0;
    const reminderDismissRate = totalReminders > 0 ? parseFloat(((reminderDismissCount / totalReminders) * 100).toFixed(1)) : 0;
    const mostTriggeredNotifications = topCategories.map((c) => ({
      category: c.category,
      count: c._count.id,
    }));

    return {
      totalNotifications,
      unreadNotifications,
      readRate,
      announcementsPublished,
      announcementReadRate,
      reminderCompletionRate,
      reminderDismissRate,
      mostTriggeredNotifications,
    };
  }
}
