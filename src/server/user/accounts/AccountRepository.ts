import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Account, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class AccountRepository extends BaseRepository<Account, Prisma.AccountCreateInput, Prisma.AccountUpdateInput> {
  constructor() {
    super(prisma, prisma.account);
  }

  async findAllByUserId(userId: string): Promise<Account[]> {
    return this.prisma.account.findMany({
      where: { userId, isArchived: false },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdAndUser(id: string, userId: string): Promise<Account | null> {
    return this.prisma.account.findFirst({
      where: { id, userId },
    });
  }

  async updateBalance(id: string, balance: number): Promise<Account> {
    return this.prisma.account.update({
      where: { id },
      data: { balance },
    });
  }
}
