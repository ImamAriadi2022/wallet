import prisma from "@/server/shared/database/Prisma";
import { NotificationGeneratorService } from "@/server/user/notifications/NotificationGeneratorService";
import { schedulerLockService } from "@/server/admin/system/SchedulerLockService";

export class ReminderSchedulerService {
  private interval: NodeJS.Timeout | null = null;
  private generator: NotificationGeneratorService;

  constructor() {
    this.generator = new NotificationGeneratorService();
  }

  start(intervalMs: number = 60000) {
    if (this.interval) return;
    this.interval = setInterval(async () => {
      const acquired = await schedulerLockService.acquire('reminder-scheduler');
      if (!acquired) return;
      await this.checkReminders();
    }, intervalMs);
    console.log('[ReminderScheduler] Started (interval: ' + intervalMs + 'ms)');
    // Run immediately
    this.checkReminders();
  }

  stop() {
    if (this.interval) {
      clearInterval(this.interval);
      this.interval = null;
      console.log('[ReminderScheduler] Stopped');
    }
  }

  private async checkReminders() {
    try {
      const now = new Date();
      const dueReminders = await prisma.userReminder.findMany({
        where: {
          remindAt: { lte: now },
          dismissedAt: null,
          completedAt: null,
        },
        include: {
          user: {
            select: { id: true, email: true },
          },
        },
      });

      for (const reminder of dueReminders) {
        try {
          let targetTitle = 'Item';
          const targetId = reminder.targetId || '';
          if (reminder.type === 'TASK' && targetId) {
            const task = await prisma.task.findUnique({ where: { id: targetId }, select: { title: true } });
            if (task) targetTitle = task.title;
          } else if (reminder.type === 'GOAL' && targetId) {
            const goal = await prisma.goal.findUnique({ where: { id: targetId }, select: { title: true } });
            if (goal) targetTitle = goal.title;
          }

          await this.generator.reminderTriggered(reminder.userId, reminder.type, targetTitle, targetId);
          
          // Mark as dismissed (auto-dismiss after triggering)
          await prisma.userReminder.update({
            where: { id: reminder.id },
            data: { dismissedAt: now },
          });
        } catch (err) {
          console.error('[ReminderScheduler] Error processing reminder ' + reminder.id + ':', err);
        }
      }
    } catch (err) {
      console.error('[ReminderScheduler] Error checking reminders:', err);
    }
  }

  async scheduleCampaignReminder(userId: string, type: string, targetId: string, title: string, remindAt: Date) {
    const existing = await prisma.userReminder.findFirst({
      where: { userId, type: type as any, targetId, dismissedAt: null, completedAt: null },
    });
    if (existing) {
      return prisma.userReminder.update({
        where: { id: existing.id },
        data: { remindAt },
      });
    }
    return prisma.userReminder.create({
      data: { userId, type: type as any, targetId, remindAt },
    });
  }
}
