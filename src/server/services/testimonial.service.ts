import { TestimonialRepository } from '../repositories/testimonial.repository';
import { AuditLogService } from './audit-log.service';
import { AppError } from '../errors/app-error';

export class TestimonialService {
  private repository: TestimonialRepository;
  private auditLog: AuditLogService;

  constructor() {
    this.repository = new TestimonialRepository();
    this.auditLog = new AuditLogService();
  }

  async getMyTestimonial(userId: string) {
    return this.repository.findByUserId(userId);
  }

  async getById(id: string, userId: string) {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any) {
    const existing = await this.repository.findByUserId(userId);
    if (existing) throw new AppError(409, 'You already have a testimonial');
    const testimonial = await this.repository.create({ userId, ...data });
    await this.auditLog.log({ userId, action: 'TESTIMONIAL_CREATED', resource: 'Testimonial', resourceId: testimonial.id, metadata: { status: testimonial.status } });
    return testimonial;
  }

  async update(id: string, userId: string, data: any) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.update(id, { ...data, status: 'PENDING' });
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }

  async getPublic() {
    return this.repository.findAllPublic();
  }

  async getAllAdmin() {
    return this.repository.findAllAdmin();
  }

  async updateStatus(id: string, status: string) {
    const existing = await this.repository.findUnique({ where: { id } });
    if (!existing) return null;
    return this.repository.update(id, { status });
  }
}
