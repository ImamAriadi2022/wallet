import { NotificationTemplateRepository } from "@/server/admin/system/NotificationTemplateRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class NotificationTemplateService {
  private repository: NotificationTemplateRepository;

  constructor() {
    this.repository = new NotificationTemplateRepository();
  }

  async getAll() {
    return this.repository.findMany({ orderBy: { key: 'asc' } });
  }

  async getById(id: string) {
    const template = await this.repository.findUnique({ where: { id } });
    if (!template) throw new AppError(404, 'Notification template not found');
    return template;
  }

  async getByKey(key: string) {
    return this.repository.findByKey(key);
  }

  async create(data: { key: string; titleTemplate: string; messageTemplate: string; category?: string; isActive?: boolean }) {
    const existing = await this.repository.findByKey(data.key);
    if (existing) throw new AppError(409, `Notification template '${data.key}' already exists`);
    return this.repository.create(data);
  }

  async update(id: string, data: { titleTemplate?: string; messageTemplate?: string; category?: string; isActive?: boolean }) {
    const template = await this.repository.findUnique({ where: { id } });
    if (!template) throw new AppError(404, 'Notification template not found');
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const template = await this.repository.findUnique({ where: { id } });
    if (!template) throw new AppError(404, 'Notification template not found');
    return this.repository.delete(id);
  }
}
