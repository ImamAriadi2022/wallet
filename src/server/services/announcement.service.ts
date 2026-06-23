import { AnnouncementRepository } from '../repositories/announcement.repository';
import { AppError } from '../errors/app-error';

export class AnnouncementService {
  private repository: AnnouncementRepository;

  constructor() {
    this.repository = new AnnouncementRepository();
  }

  async getAll() {
    return this.repository.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async getActive() {
    return this.repository.findActive();
  }

  async getById(id: string) {
    const announcement = await this.repository.findUnique({ where: { id } });
    if (!announcement) throw new AppError(404, 'Announcement not found');
    return announcement;
  }

  async create(data: any) {
    return this.repository.create(data);
  }

  async update(id: string, data: any) {
    const announcement = await this.repository.findUnique({ where: { id } });
    if (!announcement) throw new AppError(404, 'Announcement not found');
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const announcement = await this.repository.findUnique({ where: { id } });
    if (!announcement) throw new AppError(404, 'Announcement not found');
    return this.repository.delete(id);
  }
}
