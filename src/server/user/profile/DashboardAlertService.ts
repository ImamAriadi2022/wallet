import prisma from "@/server/shared/database/Prisma";

interface DashboardAlert {
  id: string;
  type: 'UPCOMING_TRIP' | 'UPCOMING_GOAL' | 'SUBSCRIPTION_WARNING' | 'AI_QUOTA_WARNING' | 'PENDING_REMINDER' | 'UNREAD_NOTIFICATION';
  title: string;
  message: string;
  priority: 'LOW' | 'NORMAL' | 'HIGH' | 'URGENT';
  targetId?: string;
  actionUrl?: string;
}

export class DashboardAlertService {
  async getAlerts(userId: string): Promise<DashboardAlert[]> {
    const alerts: DashboardAlert[] = [];

    const [trips, goals, subscription, aiQuota, pendingReminders, unreadCount] = await Promise.all([
      // Upcoming trips (READY status, within 7 days)
      prisma.trip.findMany({
        where: { userId, status: 'READY' },
        select: { id: true, title: true, startDate: true },
      }),
      // Active goals near deadline (within 14 days)
      prisma.goal.findMany({
        where: { userId, status: 'ACTIVE', targetDate: { not: null } },
        select: { id: true, title: true, targetDate: true },
      }),
      // Subscription that will expire within 14 days
      prisma.subscription.findUnique({
        where: { userId },
        include: { plan: { select: { name: true } } },
      }),
      // AI quota check
      prisma.aIQuota.findUnique({ where: { userId } }),
      // Pending reminders
      prisma.userReminder.findMany({
        where: { userId, dismissedAt: null, completedAt: null },
        select: { id: true, type: true, targetId: true, remindAt: true },
      }),
      // Unread count
      prisma.notification.count({ where: { userId, isRead: false } }),
    ]);

    // Upcoming trips
    for (const trip of trips) {
      if (trip.startDate) {
        const daysUntil = Math.ceil((trip.startDate.getTime() - Date.now()) / 86400000);
        if (daysUntil >= 0 && daysUntil <= 7) {
          alerts.push({
            id: `trip-${trip.id}`,
            type: 'UPCOMING_TRIP',
            title: 'Upcoming Trip',
            message: `"${trip.title}" starts in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}.`,
            priority: daysUntil <= 3 ? 'HIGH' : 'NORMAL',
            targetId: trip.id,
            actionUrl: `/trips/${trip.id}`,
          });
        }
      }
    }

    // Goals near deadline
    for (const goal of goals) {
      if (goal.targetDate) {
        const daysUntil = Math.ceil((goal.targetDate.getTime() - Date.now()) / 86400000);
        if (daysUntil >= 0 && daysUntil <= 14) {
          alerts.push({
            id: `goal-${goal.id}`,
            type: 'UPCOMING_GOAL',
            title: 'Goal Deadline Approaching',
            message: `"${goal.title}" is due in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}.`,
            priority: daysUntil <= 3 ? 'URGENT' : 'HIGH',
            targetId: goal.id,
            actionUrl: `/goals/${goal.id}`,
          });
        }
      }
    }

    // Subscription warning
    if (subscription && !subscription.isLifetime && subscription.expiresAt) {
      const daysUntil = Math.ceil((subscription.expiresAt.getTime() - Date.now()) / 86400000);
      if (daysUntil >= 0 && daysUntil <= 14) {
        alerts.push({
          id: `sub-${subscription.id}`,
          type: 'SUBSCRIPTION_WARNING',
          title: 'Subscription Expiring',
          message: `Your ${subscription.plan.name} plan expires in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}.`,
          priority: daysUntil <= 3 ? 'URGENT' : 'HIGH',
          targetId: subscription.id,
          actionUrl: '/subscription',
        });
      }
    }

    // AI quota warning
    if (aiQuota) {
      const remaining = aiQuota.dailyLimit - aiQuota.usedToday;
      if (remaining <= Math.ceil(aiQuota.dailyLimit * 0.2)) {
        alerts.push({
          id: `ai-quota-${aiQuota.userId}`,
          type: 'AI_QUOTA_WARNING',
          title: 'AI Quota Low',
          message: `You have ${remaining} AI request${remaining !== 1 ? 's' : ''} remaining today.`,
          priority: remaining === 0 ? 'URGENT' : 'HIGH',
          actionUrl: '/subscription',
        });
      }
    }

    // Pending reminders
    for (const reminder of pendingReminders) {
      alerts.push({
        id: `reminder-${reminder.id}`,
        type: 'PENDING_REMINDER',
        title: 'Pending Reminder',
        message: `You have a pending ${reminder.type.toLowerCase()} reminder.`,
        priority: 'NORMAL',
        targetId: reminder.id,
        actionUrl: '/reminders',
      });
    }

    // Unread notifications
    if (unreadCount > 0) {
      alerts.push({
        id: 'unread-notifications',
        type: 'UNREAD_NOTIFICATION',
        title: 'Unread Notifications',
        message: `You have ${unreadCount} unread notification${unreadCount !== 1 ? 's' : ''}.`,
        priority: unreadCount > 10 ? 'HIGH' : 'NORMAL',
        actionUrl: '/notifications',
      });
    }

    // Sort by priority: URGENT > HIGH > NORMAL > LOW
    const priorityOrder = { URGENT: 0, HIGH: 1, NORMAL: 2, LOW: 3 };
    alerts.sort((a, b) => priorityOrder[a.priority] - priorityOrder[b.priority]);

    return alerts;
  }
}
