import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Debt, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class DebtRepository extends BaseRepository<Debt, Prisma.DebtCreateInput, Prisma.DebtUpdateInput> {
  constructor() {
    super(prisma, prisma.debt);
  }

  private mapInput(data: any): any {
    if (!data) return data;
    const mapped = { ...data };
    if (mapped.type === 'HUTANG') {
      mapped.type = 'DEBT';
    } else if (mapped.type === 'PIUTANG') {
      mapped.type = 'RECEIVABLE';
    }
    return mapped;
  }

  private mapOutput(item: Debt | null): any {
    if (!item) return item;
    const mapped = { ...item } as any;
    if (mapped.type === 'DEBT') {
      mapped.type = 'HUTANG';
    } else if (mapped.type === 'RECEIVABLE') {
      mapped.type = 'PIUTANG';
    }
    return mapped;
  }

  override async create(data: any): Promise<any> {
    const mappedInput = this.mapInput(data);
    const result = await super.create(mappedInput);
    return this.mapOutput(result);
  }

  override async update(id: string | number, data: any): Promise<any> {
    const mappedInput = this.mapInput(data);
    const result = await super.update(id, mappedInput);
    return this.mapOutput(result);
  }

  async findAllByUserId(userId: string): Promise<any[]> {
    const results = await this.prisma.debt.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return results.map(item => this.mapOutput(item));
  }

  async findByIdAndUser(id: string, userId: string): Promise<any | null> {
    const result = await this.prisma.debt.findFirst({
      where: { id, userId },
    });
    return this.mapOutput(result);
  }

  override async findMany(args?: any): Promise<any[]> {
    const results = await super.findMany(args);
    return results.map(item => this.mapOutput(item));
  }

  override async findFirst(args?: any): Promise<any | null> {
    const result = await super.findFirst(args);
    return this.mapOutput(result);
  }

  override async findUnique(args: any): Promise<any | null> {
    const result = await super.findUnique(args);
    return this.mapOutput(result);
  }
}
