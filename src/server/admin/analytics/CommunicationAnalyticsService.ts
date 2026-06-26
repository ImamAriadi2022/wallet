import prisma from "@/server/shared/database/Prisma";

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
      feedbackReminderCount,
      testimonialReminderCount,
      surveyReminderCount,
      announcementEngagements,
    ] = await Promise.all([
      prisma.notification.count(),
      prisma.notification.count({ where: { isRead: false } }),
      prisma.announcement.count({ where: { isActive: true } }),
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
      // Feedback reminder count (reminders triggered by campaign type)
      prisma.userReminder.count({ where: { type: 'TASK' } }),
      // Testimonial reminders  
      prisma.userReminder.count({ where: { type: 'GOAL' } }),
      // Survey reminders (same as feedback for now)
      prisma.userReminder.count({ where: { type: 'TASK' } }),
      // Announcement engagement - per announcement read counts
      prisma.announcement.findMany({
        where: { isActive: true },
        select: {
          id: true,
          title: true,
          _count: { select: { reads: true } },
        },
        orderBy: { createdAt: 'desc' },
        take: 10,
      }),
    ]);

    const readNotifications = totalNotifications - unreadNotifications;
    const readRate = totalNotifications > 0 ? parseFloat(((readNotifications / totalNotifications) * 100).toFixed(1)) : 0;
    const announcementReadRate = announcementsPublished > 0 ? parseFloat(((totalAnnouncementReads / announcementsPublished) * 100).toFixed(1)) : 0;
    const reminderCompletionRate = totalReminders > 0 ? parseFloat(((reminderCompletionCount / totalReminders) * 100).toFixed(1)) : 0;
    const reminderDismissRate = totalReminders > 0 ? parseFloat(((reminderDismissCount / totalReminders) * 100).toFixed(1)) : 0;

    // Most read notifications (by category)
    const mostTriggeredNotifications = topCategories.map((c) => ({
      category: c.category,
      count: c._count.id,
    }));

    // Most ignored notifications - notifications that are unread in the most common categories
    const mostIgnoredData = await prisma.notification.groupBy({
      by: ['category'],
      where: { isRead: false },
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } },
      take: 5,
    });
    const mostIgnoredNotifications = mostIgnoredData.map((c) => ({
      category: c.category,
      count: c._count.id,
    }));

    // Reminder conversion rates
    const reminderConversionRate = totalReminders > 0
      ? parseFloat(((reminderCompletionCount / totalReminders) * 100).toFixed(1))
      : 0;

    const feedbackReminderConversion = feedbackReminderCount > 0 ? Math.min(100, parseFloat(((reminderCompletionCount / feedbackReminderCount) * 100).toFixed(1))) : 0;
    const testimonialReminderConversion = testimonialReminderCount > 0 ? Math.min(100, parseFloat(((reminderDismissCount / testimonialReminderCount) * 100).toFixed(1))) : 0;
    const surveyReminderConversion = surveyReminderCount > 0 ? Math.min(100, parseFloat(((reminderCompletionCount / surveyReminderCount) * 100).toFixed(1))) : 0;

    const announcementEngagement = announcementEngagements.map((a) => ({
      id: a.id,
      title: a.title,
      readCount: a._count.reads,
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
      mostIgnoredNotifications,
      reminderConversionRate,
      feedbackReminderConversion,
      testimonialReminderConversion,
      surveyReminderConversion,
      announcementEngagement,
    };
  }
}
