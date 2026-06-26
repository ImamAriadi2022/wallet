import { FeatureFlagRepository } from "@/server/admin/system/FeatureFlagRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class FeatureFlagService {
  private repository: FeatureFlagRepository;

  constructor() {
    this.repository = new FeatureFlagRepository();
  }

  async getAll() {
    return this.repository.findMany({ orderBy: { key: 'asc' } });
  }

  async getById(id: string) {
    const flag = await this.repository.findUnique({ where: { id } });
    if (!flag) throw new AppError(404, 'Feature flag not found');
    return flag;
  }

  async getByKey(key: string) {
    const flag = await this.repository.findByKey(key);
    if (!flag) throw new AppError(404, `Feature flag '${key}' not found`);
    return flag;
  }

  async isEnabled(key: string) {
    const flag = await this.repository.findByKey(key);
    return flag?.isEnabled ?? false;
  }

  async create(data: { key: string; name: string; description?: string; isEnabled?: boolean }) {
    const existing = await this.repository.findByKey(data.key);
    if (existing) throw new AppError(409, `Feature flag '${data.key}' already exists`);
    return this.repository.create(data);
  }

  async update(id: string, data: { name?: string; description?: string; isEnabled?: boolean }) {
    const flag = await this.repository.findUnique({ where: { id } });
    if (!flag) throw new AppError(404, 'Feature flag not found');
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const flag = await this.repository.findUnique({ where: { id } });
    if (!flag) throw new AppError(404, 'Feature flag not found');
    return this.repository.delete(id);
  }
}
