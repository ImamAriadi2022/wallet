import { DebtRepository } from "@/server/user/debts/DebtRepository";
import { Debt } from '@prisma/client';
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";

export class DebtService {
  private repository: DebtRepository;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new DebtRepository();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string): Promise<Debt[]> {
    return this.repository.findAllByUserId(userId);
  }

  async getById(id: string, userId: string): Promise<Debt | null> {
    return this.repository.findByIdAndUser(id, userId);
  }

  private normalizeDueDate(value: unknown): Date | null | undefined {
    if (value === undefined) return undefined;
    if (value === null) return null;
    if (value instanceof Date) return isNaN(value.getTime()) ? null : value;
    if (typeof value === 'string') {
      const trimmed = value.trim();
      if (!trimmed) return null;
      const parsed = /^\d{4}-\d{2}-\d{2}$/.test(trimmed)
        ? new Date(`${trimmed}T00:00:00.000Z`)
        : new Date(trimmed);
      return isNaN(parsed.getTime()) ? null : parsed;
    }
    return null;
  }

  async create(userId: string, data: any): Promise<Debt> {
    const payload = {
      ...data,
      dueDate: this.normalizeDueDate(data.dueDate),
    };
    const debt = await this.repository.create({ userId, ...payload });
    await this.analytics.trackUserEvent(userId, 'DEBT_CREATED', 'FINANCE', { debtId: debt.id, name: debt.name, amount: debt.amount });
    return debt;
  }

  async update(id: string, userId: string, data: any): Promise<Debt | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    const payload = {
      ...data,
      ...(data.dueDate !== undefined ? { dueDate: this.normalizeDueDate(data.dueDate) } : {}),
    };
    const result = await this.repository.update(id, payload);
    if (result && data.status === 'PAID' && existing.status !== 'PAID') {
      await this.analytics.trackUserEvent(userId, 'DEBT_PAID', 'FINANCE', { debtId: result.id, name: result.name, amount: result.amount });
    }
    return result;
  }

  async payDebt(id: string, userId: string, paymentAmount: number): Promise<Debt | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    const newRemaining = Math.max(0, existing.remainingAmount - paymentAmount);
    const newStatus = newRemaining <= 0 ? 'PAID' : existing.status;
    const result = await this.repository.update(id, { remainingAmount: newRemaining, status: newStatus });
    if (result && newStatus === 'PAID') {
      await this.analytics.trackUserEvent(userId, 'DEBT_PAID', 'FINANCE', { debtId: result.id, name: result.name, amount: result.amount });
    }
    return result;
  }

  async delete(id: string, userId: string): Promise<Debt | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
