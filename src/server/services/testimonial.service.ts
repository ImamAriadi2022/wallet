import { TestimonialRepository } from '../repositories/testimonial.repository';
import { AppError } from '../errors/app-error';

export class TestimonialService {
  private repository: TestimonialRepository;

  constructor() {
    this.repository = new TestimonialRepository();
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
    return this.repository.create({ userId, ...data });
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
