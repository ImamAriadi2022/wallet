import { FeedbackRepository } from "@/server/admin/campaigns/FeedbackRepository";
import { AuditLogService } from "@/server/admin/audit/AuditLogService";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class FeedbackService {
  private repository: FeedbackRepository;
  private auditLog: AuditLogService;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new FeedbackRepository();
    this.auditLog = new AuditLogService();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string) {
    return this.repository.findByUserId(userId);
  }

  async getAllAdmin() {
    return this.repository.findAllAdmin();
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async getByIdAdmin(id: string) {
    return this.repository.findUnique({ where: { id } });
  }

  async create(userId: string, data: any) {
    const feedback = await this.repository.create({ userId, ...data });
    await this.auditLog.log({ userId, action: 'FEEDBACK_CREATED', resource: 'Feedback', resourceId: feedback.id, metadata: { type: data.type, rating: data.rating } });
    await this.analytics.trackUserEvent(userId, 'FEEDBACK_CREATED', 'COLLABORATION', { feedbackId: feedback.id, type: data.type, rating: data.rating });
    return feedback;
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.update(id, data);
  }

  async updateAdmin(id: string, data: any) {
    const existing = await this.repository.findUnique({ where: { id } });
    if (!existing) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
