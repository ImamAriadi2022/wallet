import { FeedbackRepository } from '../repositories/feedback.repository';
import { AuditLogService } from './audit-log.service';

export class FeedbackService {
  private repository: FeedbackRepository;
  private auditLog: AuditLogService;

  constructor() {
    this.repository = new FeedbackRepository();
    this.auditLog = new AuditLogService();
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
