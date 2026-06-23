import { DebtRepository } from '../repositories/debt.repository';
import { Debt } from '@prisma/client';

export class DebtService {
  private repository: DebtRepository;

  constructor() {
    this.repository = new DebtRepository();
  }

  async getAll(userId: string): Promise<Debt[]> {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string): Promise<Debt | null> {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any): Promise<Debt> {
    return this.repository.create({ userId, ...data });
  }

  async update(id: string, userId: string, data: any): Promise<Debt | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string): Promise<Debt | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
