import { BaseRepository } from './base.repository';
import { Debt, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class DebtRepository extends BaseRepository<Debt, Prisma.DebtCreateInput, Prisma.DebtUpdateInput> {
  constructor() {
    super(prisma, prisma.debt);
  }

  async findAllByUserId(userId: string): Promise<Debt[]> {
    return this.prisma.debt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdAndUser(id: string, userId: string): Promise<Debt | null> {
    return this.prisma.debt.findFirst({
      where: { id, userId },
    });
  }
}
