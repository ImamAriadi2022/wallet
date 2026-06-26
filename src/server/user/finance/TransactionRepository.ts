import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Transaction, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export interface TransactionFilter {
  userId: string;
  accountId?: string;
  type?: string;
  category?: string;
  startDate?: string;
  endDate?: string;
  q?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class TransactionRepository extends BaseRepository<Transaction, Prisma.TransactionUncheckedCreateInput, Prisma.TransactionUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.transaction);
  }

  async findWithFilters(filter: TransactionFilter) {
    const { userId, accountId, type, category, startDate, endDate, q, page = 1, limit = 10, sortBy = 'transactionDate', sortOrder = 'desc' } = filter;

    const where: any = { userId };

    if (accountId) where.accountId = accountId;
    if (type) where.type = type;
    if (category) where.category = category;
    if (startDate || endDate) {
      where.transactionDate = {};
      if (startDate) where.transactionDate.gte = new Date(startDate);
      if (endDate) where.transactionDate.lte = new Date(endDate);
    }
    if (q) {
      where.OR = [
        { description: { contains: q } },
        { notes: { contains: q } },
        { category: { contains: q } },
      ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.transaction.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
        include: { account: { select: { name: true, color: true, icon: true } } },
      }),
      this.prisma.transaction.count({ where }),
    ]);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async findByIdAndUser(id: string, userId: string): Promise<Transaction | null> {
    return this.prisma.transaction.findFirst({
      where: { id, userId },
    });
  }
}
