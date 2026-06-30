import { CategoryRepository } from "@/server/user/finance/CategoryRepository";

export class CategoryService {
  private repository: CategoryRepository;

  constructor() {
    this.repository = new CategoryRepository();
  }

  async getAll(userId: string, type?: string) {
    return this.repository.findAllByUserId(userId, type);
  }

  async create(userId: string, data: { name: string; color?: string; type?: string }) {
    return this.repository.create({ userId, ...data });
  }

  async update(id: string, userId: string, data: { name?: string; color?: string }) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string) {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
