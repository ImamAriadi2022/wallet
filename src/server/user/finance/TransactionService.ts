import { TransactionRepository } from "@/server/user/finance/TransactionRepository";
import { AccountRepository } from "@/server/user/accounts/AccountRepository";
import { Transaction } from '@prisma/client';
import { AppError } from "@/server/shared/errors/AppError";
import prisma from "@/server/shared/database/Prisma";
import { AnalyticsTrackingService } from "@/server/admin/analytics/AnalyticsTrackingService";
import type { TransactionFilterDTO } from "@/shared/dto/finance/TransactionDTO";

export class TransactionService {
  private repository: TransactionRepository;
  private accountRepo: AccountRepository;
  private analytics: AnalyticsTrackingService;

  constructor() {
    this.repository = new TransactionRepository();
    this.accountRepo = new AccountRepository();
    this.analytics = new AnalyticsTrackingService();
  }

  async getAll(userId: string, filter: Partial<TransactionFilterDTO>) {
    return this.repository.findWithFilters({ userId, ...filter } as TransactionFilterDTO);
  }

  async getById(id: string, userId: string): Promise<Transaction | null> {
    return this.repository.findByIdAndUser(id, userId);
  }

  async create(userId: string, data: any): Promise<Transaction> {
    const { toAccountId, accountId, type, amount, ...rest } = data;

    const account = await this.accountRepo.findByIdAndUser(accountId, userId);
    if (!account) {
      throw new AppError(404, 'Account not found');
    }

    if (type === 'TRANSFER') {
      if (!toAccountId) {
        throw new AppError(400, 'Target account (toAccountId) is required for transfer');
      }
      if (toAccountId === accountId) {
        throw new AppError(400, 'Cannot transfer to the same account');
      }

      const targetAccount = await this.accountRepo.findByIdAndUser(toAccountId, userId);
      if (!targetAccount) {
        throw new AppError(404, 'Target account not found');
      }

      return prisma.$transaction(async (tx) => {
        const transaction = await tx.transaction.create({
          data: {
            userId,
            accountId,
            toAccountId,
            type: 'TRANSFER',
            amount,
            ...rest,
          },
        });

        await tx.account.update({
          where: { id: accountId },
          data: { balance: { decrement: amount } },
        });

        await tx.account.update({
          where: { id: toAccountId },
          data: { balance: { increment: amount } },
        });

        await this.analytics.trackUserEvent(userId, 'TRANSACTION_CREATED', 'FINANCE', { transactionId: transaction.id, type: 'TRANSFER', amount });
        return transaction;
      });
    }

    const balanceChange = type === 'INCOME' ? amount : -amount;

    return prisma.$transaction(async (tx) => {
      const transaction = await tx.transaction.create({
        data: {
          userId,
          accountId,
          type,
          amount,
          ...rest,
        },
      });

      await tx.account.update({
        where: { id: accountId },
        data: { balance: { increment: balanceChange } },
      });

      await this.analytics.trackUserEvent(userId, 'TRANSACTION_CREATED', 'FINANCE', { transactionId: transaction.id, type, amount });
      if (type === 'INCOME') {
        await this.analytics.trackUserEvent(userId, 'INCOME_CREATED', 'FINANCE', { transactionId: transaction.id, amount });
      } else if (type === 'EXPENSE') {
        await this.analytics.trackUserEvent(userId, 'EXPENSE_CREATED', 'FINANCE', { transactionId: transaction.id, amount });
      }
      return transaction;
    });
  }

  async update(id: string, userId: string, data: any): Promise<Transaction | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    if (data.accountId && data.accountId !== existing.accountId) {
      const newAccount = await this.accountRepo.findByIdAndUser(data.accountId, userId);
      if (!newAccount) {
        throw new AppError(404, 'New account not found');
      }
    }

    return this.repository.update(id, data);
  }

  async delete(id: string, userId: string): Promise<Transaction | null> {
    const existing = await this.repository.findByIdAndUser(id, userId);
    if (!existing) return null;

    const balanceReversal = existing.type === 'INCOME' ? -existing.amount : existing.amount;

    return prisma.$transaction(async (tx) => {
      if (existing.type === 'TRANSFER' && existing.toAccountId) {
        await tx.account.update({
          where: { id: existing.accountId },
          data: { balance: { increment: existing.amount } },
        });
        await tx.account.update({
          where: { id: existing.toAccountId },
          data: { balance: { decrement: existing.amount } },
        });
      } else {
        await tx.account.update({
          where: { id: existing.accountId },
          data: { balance: { increment: balanceReversal } },
        });
      }

      return tx.transaction.delete({ where: { id } });
    });
  }
}
