import { WeddingEventRepository } from "@/server/user/weddings/WeddingEventRepository";
import { WeddingEvent } from '@prisma/client';
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class WeddingEventService {
  private repository: WeddingEventRepository;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new WeddingEventRepository();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string): Promise<WeddingEvent[]> {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string): Promise<WeddingEvent | null> {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any): Promise<WeddingEvent> {
    const event = await this.repository.create({ userId, ...data });
    await this.analytics.trackUserEvent(userId, 'WEDDING_EVENT_CREATED', 'FINANCE', { eventId: event.id, personName: event.personName, amount: event.amount });
    return event;
  }

  async update(id: string, userId: string, data: any): Promise<WeddingEvent | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string): Promise<WeddingEvent | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
