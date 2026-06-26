import prisma from "@/server/shared/database/Prisma";
import { NotificationService } from "@/server/user/notifications/NotificationService";

export class NotificationGeneratorService {
  private notificationService: NotificationService;

  constructor() {
    this.notificationService = new NotificationService();
  }

  private async shouldNotify(userId: string, category: string): Promise<boolean> {
    const pref = await prisma.notificationPreference.findUnique({ where: { userId } });
    if (!pref) return true;

    const keyMap: Record<string, string> = {
      TASKS: 'enableTasks',
      GOALS: 'enableGoals',
      TRAVEL: 'enableTravel',
      WISHLIST: 'enableWishlist',
      PROJECTS: 'enableProjects',
      SUBSCRIPTION: 'enableSubscription',
      AI: 'enableAI',
      SYSTEM: 'enableSystem',
      ANNOUNCEMENTS: 'enableAnnouncements',
    };

    const key = keyMap[category];
    if (!key) return true;
    return (pref as any)[key] !== false;
  }

  async taskCompleted(userId: string, taskTitle: string, taskId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'TASKS'))) return;
    await this.notificationService.create({
      userId, type: 'TASK', category: 'TASK', priority: 'NORMAL',
      title: 'Task Completed',
      message: `Task "${taskTitle}" has been completed.`,
      metadata: JSON.stringify({ taskId }),
    });
  }

  async taskCreated(userId: string, taskTitle: string, taskId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'TASKS'))) return;
    await this.notificationService.create({
      userId, type: 'TASK', category: 'TASK', priority: 'LOW',
      title: 'New Task Created',
      message: `Task "${taskTitle}" has been created.`,
      metadata: JSON.stringify({ taskId }),
    });
  }

  async taskOverdue(userId: string, taskTitle: string, taskId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'TASKS'))) return;
    await this.notificationService.create({
      userId, type: 'TASK', category: 'TASK', priority: 'HIGH',
      title: 'Task Overdue',
      message: `Task "${taskTitle}" is overdue!`,
      metadata: JSON.stringify({ taskId }),
    });
  }

  async goalAchieved(userId: string, goalTitle: string, goalId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'GOALS'))) return;
    await this.notificationService.create({
      userId, type: 'GOAL', category: 'GOAL', priority: 'HIGH',
      title: 'Goal Achieved!',
      message: `Congratulations! You achieved your goal "${goalTitle}".`,
      metadata: JSON.stringify({ goalId }),
    });
  }

  async goalProgressMilestone(userId: string, goalTitle: string, progress: number, goalId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'GOALS'))) return;
    await this.notificationService.create({
      userId, type: 'GOAL', category: 'GOAL', priority: 'NORMAL',
      title: 'Goal Progress Update',
      message: `Your goal "${goalTitle}" is ${progress}% complete. Keep going!`,
      metadata: JSON.stringify({ goalId, progress }),
    });
  }

  async goalCreated(userId: string, goalTitle: string, goalId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'GOALS'))) return;
    await this.notificationService.create({
      userId, type: 'GOAL', category: 'GOAL', priority: 'LOW',
      title: 'New Goal Created',
      message: `Goal "${goalTitle}" has been created.`,
      metadata: JSON.stringify({ goalId }),
    });
  }

  async projectCreated(userId: string, projectName: string, projectId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'PROJECTS'))) return;
    await this.notificationService.create({
      userId, type: 'TASK', category: 'PROJECTS', priority: 'LOW',
      title: 'New Project Created',
      message: `Project "${projectName}" has been created.`,
      metadata: JSON.stringify({ projectId }),
    });
  }

  async projectCompleted(userId: string, projectName: string, projectId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'PROJECTS'))) return;
    await this.notificationService.create({
      userId, type: 'TASK', category: 'PROJECTS', priority: 'NORMAL',
      title: 'Project Completed',
      message: `Project "${projectName}" has been completed!`,
      metadata: JSON.stringify({ projectId }),
    });
  }

  async tripReady(userId: string, tripTitle: string, tripId: string, daysUntil: number): Promise<void> {
    if (!(await this.shouldNotify(userId, 'TRAVEL'))) return;
    await this.notificationService.create({
      userId, type: 'TRAVEL', category: 'TRAVEL', priority: daysUntil <= 3 ? 'HIGH' : 'NORMAL',
      title: 'Trip is Coming Up',
      message: `Your trip "${tripTitle}" is in ${daysUntil} day${daysUntil !== 1 ? 's' : ''}.`,
      metadata: JSON.stringify({ tripId, daysUntil }),
    });
  }

  async tripActive(userId: string, tripTitle: string, tripId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'TRAVEL'))) return;
    await this.notificationService.create({
      userId, type: 'TRAVEL', category: 'TRAVEL', priority: 'HIGH',
      title: 'Trip Started',
      message: `Your trip "${tripTitle}" has started. Have a great time!`,
      metadata: JSON.stringify({ tripId }),
    });
  }

  async tripCompleted(userId: string, tripTitle: string, tripId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'TRAVEL'))) return;
    await this.notificationService.create({
      userId, type: 'TRAVEL', category: 'TRAVEL', priority: 'LOW',
      title: 'Trip Completed',
      message: `Your trip "${tripTitle}" has ended. Don't forget to leave a review!`,
      metadata: JSON.stringify({ tripId }),
    });
  }

  async wishlistReadyToBuy(userId: string, itemName: string, wishlistItemId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'WISHLIST'))) return;
    await this.notificationService.create({
      userId, type: 'WISHLIST', category: 'WISHLIST', priority: 'NORMAL',
      title: 'Wishlist Item Available',
      message: `"${itemName}" from your wishlist is now available to purchase!`,
      metadata: JSON.stringify({ wishlistItemId }),
    });
  }

  async wishlistAdded(userId: string, itemName: string, wishlistItemId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'WISHLIST'))) return;
    await this.notificationService.create({
      userId, type: 'WISHLIST', category: 'WISHLIST', priority: 'LOW',
      title: 'New Wishlist Item',
      message: `"${itemName}" has been added to your wishlist.`,
      metadata: JSON.stringify({ wishlistItemId }),
    });
  }

  async subscriptionExpiring(userId: string, planName: string, subscriptionId: string, daysUntilExpiry: number): Promise<void> {
    if (!(await this.shouldNotify(userId, 'SUBSCRIPTION'))) return;
    await this.notificationService.create({
      userId, type: 'SUBSCRIPTION', category: 'SUBSCRIPTION', priority: daysUntilExpiry <= 3 ? 'URGENT' : 'HIGH',
      title: 'Subscription Expiring Soon',
      message: `Your ${planName} plan will expire in ${daysUntilExpiry} day${daysUntilExpiry !== 1 ? 's' : ''}. Renew to continue enjoying premium features.`,
      metadata: JSON.stringify({ subscriptionId, planName, daysUntilExpiry }),
    });
  }

  async subscriptionCreated(userId: string, planName: string, subscriptionId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'SUBSCRIPTION'))) return;
    await this.notificationService.create({
      userId, type: 'SUBSCRIPTION', category: 'SUBSCRIPTION', priority: 'NORMAL',
      title: 'Subscription Activated',
      message: `Your ${planName} plan is now active. Enjoy all the features!`,
      metadata: JSON.stringify({ subscriptionId, planName }),
    });
  }

  async subscriptionExpired(userId: string, planName: string, subscriptionId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'SUBSCRIPTION'))) return;
    await this.notificationService.create({
      userId, type: 'SUBSCRIPTION', category: 'SUBSCRIPTION', priority: 'URGENT',
      title: 'Subscription Expired',
      message: `Your ${planName} plan has expired. Upgrade to continue enjoying premium features.`,
      metadata: JSON.stringify({ subscriptionId, planName }),
    });
  }

  async subscriptionUpgraded(userId: string, planName: string, subscriptionId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'SUBSCRIPTION'))) return;
    await this.notificationService.create({
      userId, type: 'SUBSCRIPTION', category: 'SUBSCRIPTION', priority: 'NORMAL',
      title: 'Subscription Upgraded',
      message: `You've been upgraded to ${planName}. Enjoy your new features!`,
      metadata: JSON.stringify({ subscriptionId, planName }),
    });
  }

  async aiQuotaLow(userId: string, remaining: number, total: number): Promise<void> {
    if (!(await this.shouldNotify(userId, 'AI'))) return;
    await this.notificationService.create({
      userId, type: 'AI', category: 'AI', priority: 'HIGH',
      title: 'AI Quota Running Low',
      message: `You have ${remaining} out of ${total} AI requests remaining.`,
      metadata: JSON.stringify({ remaining, total }),
    });
  }

  async aiQuotaReset(userId: string, newLimit: number): Promise<void> {
    if (!(await this.shouldNotify(userId, 'AI'))) return;
    await this.notificationService.create({
      userId, type: 'AI', category: 'AI', priority: 'LOW',
      title: 'AI Quota Reset',
      message: `Your AI quota has been reset. You have ${newLimit} requests available today.`,
      metadata: JSON.stringify({ newLimit }),
    });
  }

  async aiQuotaExhausted(userId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, 'AI'))) return;
    await this.notificationService.create({
      userId, type: 'AI', category: 'AI', priority: 'URGENT',
      title: 'AI Quota Exhausted',
      message: 'You have used all your AI requests. Upgrade your plan to continue using AI features.',
      metadata: JSON.stringify({ exhausted: true }),
    });
  }

  async systemNotification(userId: string, title: string, message: string): Promise<void> {
    await this.notificationService.create({
      userId, type: 'SYSTEM', category: 'SYSTEM', priority: 'NORMAL',
      title, message,
    });
  }

  async reminderTriggered(userId: string, type: string, targetTitle: string, targetId: string): Promise<void> {
    if (!(await this.shouldNotify(userId, type === 'TASK' ? 'TASKS' : 'GOALS'))) return;
    await this.notificationService.create({
      userId, type: 'REMINDER', category: type === 'TASK' ? 'TASK' : 'GOAL', priority: 'NORMAL',
      title: 'Reminder',
      message: `Reminder: "${targetTitle}" needs your attention.`,
      metadata: JSON.stringify({ [type.toLowerCase() + 'Id']: targetId }),
    });
  }
}
