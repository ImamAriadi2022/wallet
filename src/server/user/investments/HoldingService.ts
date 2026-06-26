import { HoldingRepository } from "@/server/user/investments/HoldingRepository";
import { Holding } from '@prisma/client';

export class HoldingService {
  private repository: HoldingRepository;

  constructor() {
    this.repository = new HoldingRepository();
  }

  async getAll(userId: string): Promise<Holding[]> {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string): Promise<Holding | null> {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any): Promise<Holding> {
    return this.repository.create({ userId, ...data });
  }

  async update(id: string, userId: string, data: any): Promise<Holding | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string): Promise<Holding | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
