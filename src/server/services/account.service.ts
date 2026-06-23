import { AccountRepository } from '../repositories/account.repository';
import { Account } from '@prisma/client';

export class AccountService {
  private repository: AccountRepository;

  constructor() {
    this.repository = new AccountRepository();
  }

  async getAll(userId: string): Promise<Account[]> {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string): Promise<Account | null> {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any): Promise<Account> {
    return this.repository.create({ userId, ...data });
  }

  async update(id: string, userId: string, data: any): Promise<Account> {
    const account = await this.repository.findByIdAndUser(id, userId);
    if (!account) return null as any;
    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string): Promise<Account | null> {
    const account = await this.repository.findByIdAndUser(id, userId);
    if (!account) return null;
    return this.repository.delete(id);
  }
}
