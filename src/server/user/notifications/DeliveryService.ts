import { NotificationDeliveryRepository } from "@/server/user/notifications/NotificationDeliveryRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class DeliveryService {
  private repository: NotificationDeliveryRepository;

  constructor() {
    this.repository = new NotificationDeliveryRepository();
  }

  async getByNotificationId(notificationId: string) {
    return this.repository.findByNotificationId(notificationId);
  }

  async create(data: any) {
    return this.repository.create(data);
  }

  async markSent(id: string) {
    const delivery = await this.repository.findUnique({ where: { id } });
    if (!delivery) throw new AppError(404, 'Delivery record not found');
    return this.repository.update(id, { status: 'SENT', sentAt: new Date() } as any);
  }

  async markFailed(id: string) {
    const delivery = await this.repository.findUnique({ where: { id } });
    if (!delivery) throw new AppError(404, 'Delivery record not found');
    return this.repository.update(id, { status: 'FAILED' } as any);
  }
}
