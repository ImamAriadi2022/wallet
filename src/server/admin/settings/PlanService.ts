import { PlanRepository } from "@/server/admin/settings/PlanRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class PlanService {
  private repository: PlanRepository;

  constructor() {
    this.repository = new PlanRepository();
  }

  async getAll() {
    return this.repository.findMany({ orderBy: { price: 'asc' } });
  }

  async getActive() {
    return this.repository.findActive();
  }

  async getById(id: string) {
    const plan = await this.repository.findUnique({ where: { id } });
    if (!plan) throw new AppError(404, 'Plan not found');
    return plan;
  }

  async findBySlug(slug: string) {
    const plan = await this.repository.findBySlug(slug);
    if (!plan) throw new AppError(404, 'Plan not found');
    return plan;
  }

  async create(data: any) {
    const existing = await this.repository.findUnique({ where: { slug: data.slug } });
    if (existing) throw new AppError(409, 'Plan with this slug already exists');
    return this.repository.create(data);
  }

  async update(id: string, data: any) {
    const plan = await this.repository.findUnique({ where: { id } });
    if (!plan) throw new AppError(404, 'Plan not found');
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const plan = await this.repository.findUnique({ where: { id } });
    if (!plan) throw new AppError(404, 'Plan not found');
    return this.repository.delete(id);
  }
}
