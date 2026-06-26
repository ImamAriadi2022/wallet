import prisma from "@/server/shared/database/Prisma";

export class NotificationAnalyticsService {
  async getNotification(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [total, read, unread, reminders, completedReminders, dismissedReminders, announcements, announcementReads, byType] = await Promise.all([
      prisma.notification.count(where),
      prisma.notification.count({ where: { ...where, isRead: true } }),
      prisma.notification.count({ where: { ...where, isRead: false } }),
      prisma.userReminder.count(),
      prisma.userReminder.count({ where: { completedAt: { not: null } } }),
      prisma.userReminder.count({ where: { dismissedAt: { not: null } } }),
      prisma.announcement.count(),
      prisma.announcementRead.count(),
      prisma.notification.groupBy({
        by: ['type'],
        where,
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 10,
      }),
    ]);

    const openRate = total > 0 ? parseFloat(((read / total) * 100).toFixed(1)) : 0;
    const readRate = openRate;
    const reminderConversion = reminders > 0 ? parseFloat(((completedReminders / reminders) * 100).toFixed(1)) : 0;
    const announcementEngagement = announcements > 0 ? parseFloat(((announcementReads / announcements) * 100).toFixed(1)) : 0;
    const mostOpened = byType.map(t => ({ type: t.type, count: t._count.id })).slice(0, 5);
    const unreadByType = await prisma.notification.groupBy({
      by: ['type'],
      where: { ...where, isRead: false },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    });
    const mostIgnored = unreadByType.map(t => ({ type: t.type, count: t._count.id }));

    return {
      total, read, unread, openRate, readRate,
      totalReminders: reminders, completedReminders, dismissedReminders, reminderConversion,
      totalAnnouncements: announcements, announcementReads, announcementEngagement,
      mostOpened, mostIgnored,
    };
  }
}
