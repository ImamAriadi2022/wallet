import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Goal, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class GoalRepository extends BaseRepository<Goal, Prisma.GoalCreateInput, Prisma.GoalUpdateInput> {
  constructor() {
    super(prisma, prisma.goal);
  }

  private serializeToDescription(data: any): any {
    const result = { ...data };
    const extra: Record<string, any> = {};
    if (result.notes !== undefined) extra.notes = result.notes;
    if (result.color !== undefined) extra.color = result.color;
    if (result.icon !== undefined) extra.icon = result.icon;
    if (result.linkedAccountId !== undefined) extra.linkedAccountId = result.linkedAccountId;
    if (result.savingsType !== undefined) extra.savingsType = result.savingsType;
    if (Object.keys(extra).length > 0) {
      result.description = JSON.stringify(extra);
    }
    delete result.notes;
    delete result.color;
    delete result.icon;
    delete result.linkedAccountId;
    delete result.savingsType;
    return result;
  }

  private deserializeFromDescription(item: any): any {
    if (!item) return item;
    const result = { ...item };
    result.notes = null;
    result.color = '#6366f1';
    result.icon = 'target';
    if (item.description) {
      try {
        const parsed = JSON.parse(item.description);
        if (parsed && typeof parsed === 'object') {
          if (parsed.notes !== undefined) result.notes = parsed.notes;
          if (parsed.color !== undefined) result.color = parsed.color;
          if (parsed.icon !== undefined) result.icon = parsed.icon;
          if (parsed.linkedAccountId !== undefined) result.linkedAccountId = parsed.linkedAccountId;
          if (parsed.savingsType !== undefined) result.savingsType = parsed.savingsType;
        }
      } catch (e) {
        result.notes = item.description;
      }
    }
    return result;
  }

  override async create(data: any): Promise<any> {
    const mapped = this.serializeToDescription(data);
    const result = await super.create(mapped);
    return this.deserializeFromDescription(result);
  }

  override async update(id: string | number, data: any): Promise<any> {
    const existing = await this.prisma.goal.findUnique({ where: { id: id as string } });
    let existingExtra: Record<string, any> = {};
    if (existing?.description) {
      try {
        const parsed = JSON.parse(existing.description);
        if (parsed && typeof parsed === 'object') {
          existingExtra = parsed;
        }
      } catch (e) {
        existingExtra.notes = existing.description;
      }
    }

    const mapped = { ...data };
    if (mapped.notes !== undefined) existingExtra.notes = mapped.notes;
    if (mapped.color !== undefined) existingExtra.color = mapped.color;
    if (mapped.icon !== undefined) existingExtra.icon = mapped.icon;
    if (mapped.linkedAccountId !== undefined) existingExtra.linkedAccountId = mapped.linkedAccountId;
    if (mapped.savingsType !== undefined) existingExtra.savingsType = mapped.savingsType;

    mapped.description = JSON.stringify(existingExtra);
    delete mapped.notes;
    delete mapped.color;
    delete mapped.icon;
    delete mapped.linkedAccountId;
    delete mapped.savingsType;

    const result = await super.update(id, mapped);
    return this.deserializeFromDescription(result);
  }

  async findAllByUserId(userId: string) {
    const results = await this.prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { milestones: { orderBy: { order: 'asc' } } },
    });
    return results.map(item => this.deserializeFromDescription(item));
  }

  async findByIdAndUser(id: string, userId: string) {
    const result = await this.prisma.goal.findFirst({
      where: { id, userId },
      include: { milestones: { orderBy: { order: 'asc' } } },
    });
    return this.deserializeFromDescription(result);
  }

  override async findMany(args?: any): Promise<any[]> {
    const results = await super.findMany(args);
    return results.map(item => this.deserializeFromDescription(item));
  }

  override async findFirst(args?: any): Promise<any | null> {
    const result = await super.findFirst(args);
    return this.deserializeFromDescription(result);
  }

  override async findUnique(args: any): Promise<any | null> {
    const result = await super.findUnique(args);
    return this.deserializeFromDescription(result);
  }
}
