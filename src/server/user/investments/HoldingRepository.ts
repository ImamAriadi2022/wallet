import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Holding, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class HoldingRepository extends BaseRepository<Holding, Prisma.HoldingCreateInput, Prisma.HoldingUpdateInput> {
  constructor() {
    super(prisma, prisma.holding);
  }

  private mapInput(data: any): any {
    if (!data) return data;
    const mapped = { ...data };
    if (mapped.symbol !== undefined) {
      mapped.notes = mapped.symbol;
      delete mapped.symbol;
    }
    if (mapped.averageBuyPrice !== undefined) {
      mapped.averagePrice = mapped.averageBuyPrice;
      delete mapped.averageBuyPrice;
    }
    if (mapped.assetType !== undefined) {
      mapped.type = mapped.assetType;
      delete mapped.assetType;
    }
    return mapped;
  }

  private mapOutput(item: Holding | null): any {
    if (!item) return item;
    const mapped = { ...item } as any;
    mapped.symbol = item.notes || '';
    mapped.averageBuyPrice = item.averagePrice;
    mapped.assetType = item.type;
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
    const results = await this.prisma.holding.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
    return results.map(item => this.mapOutput(item));
  }

  async findByIdAndUser(id: string, userId: string): Promise<any | null> {
    const result = await this.prisma.holding.findFirst({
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
