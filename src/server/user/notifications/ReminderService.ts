import { UserReminderRepository } from "@/server/user/notifications/UserReminderRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class ReminderService {
  private repository: UserReminderRepository;

  constructor() {
    this.repository = new UserReminderRepository();
  }

  async getAll(userId: string) {
    return this.repository.findByUserId(userId);
  }

  async getPending(userId: string) {
    return this.repository.findPending(userId);
  }

  async dismiss(id: string, userId: string) {
    const reminder = await this.repository.findUnique({ where: { id } });
    if (!reminder || reminder.userId !== userId) throw new AppError(404, 'Reminder not found');
    return this.repository.update(id, { dismissedAt: new Date() } as any);
  }

  async complete(id: string, userId: string) {
    const reminder = await this.repository.findUnique({ where: { id } });
    if (!reminder || reminder.userId !== userId) throw new AppError(404, 'Reminder not found');
    return this.repository.update(id, { completedAt: new Date() } as any);
  }

  async createOrUpdate(userId: string, type: string, data: { targetId?: string; remindAt?: Date }) {
    const existing = await this.repository.findByType(userId, type);
    if (existing.length > 0) {
      return this.repository.update(existing[0].id, { remindAt: data.remindAt } as any);
    }
    return this.repository.create({ userId, type, ...data } as any);
  }
}
