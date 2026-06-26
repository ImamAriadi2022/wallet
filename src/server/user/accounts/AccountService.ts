import { AccountRepository } from "@/server/user/accounts/AccountRepository";
import { Account } from '@prisma/client';
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class AccountService {
  private repository: AccountRepository;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new AccountRepository();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string): Promise<Account[]> {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string): Promise<Account | null> {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any): Promise<Account> {
    const account = await this.repository.create({ userId, ...data });
    await this.analytics.trackUserEvent(userId, 'ACCOUNT_CREATED', 'FINANCE', { accountId: account.id, name: account.name });
    return account;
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
