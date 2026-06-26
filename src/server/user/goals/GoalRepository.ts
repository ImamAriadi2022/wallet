import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Goal, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class GoalRepository extends BaseRepository<Goal, Prisma.GoalCreateInput, Prisma.GoalUpdateInput> {
  constructor() {
    super(prisma, prisma.goal);
  }

  private mapInput(data: any): any {
    if (!data) return data;
    const mapped = { ...data };
    if (mapped.name !== undefined) {
      mapped.title = mapped.name;
      delete mapped.name;
    }
    if (mapped.targetAmount !== undefined) {
      mapped.targetValue = mapped.targetAmount;
      delete mapped.targetAmount;
    }
    if (mapped.currentAmount !== undefined) {
      mapped.currentValue = mapped.currentAmount;
      delete mapped.currentAmount;
    }
    if (mapped.deadline !== undefined) {
      mapped.targetDate = mapped.deadline;
      delete mapped.deadline;
    }
    if (mapped.category === 'FINANCIAL') {
      mapped.category = 'FINANCE';
    } else if (mapped.category === 'LIFE') {
      mapped.category = 'PERSONAL';
    }

    const descObj: any = {};
    if (mapped.notes !== undefined) descObj.notes = mapped.notes;
    if (mapped.color !== undefined) descObj.color = mapped.color;
    if (mapped.icon !== undefined) descObj.icon = mapped.icon;

    mapped.description = JSON.stringify(descObj);
    delete mapped.notes;
    delete mapped.color;
    delete mapped.icon;
    return mapped;
  }

  private mapOutput(item: any): any {
    if (!item) return item;
    const mapped = { ...item } as any;
    mapped.name = item.title;
    mapped.targetAmount = item.targetValue;
    mapped.currentAmount = item.currentValue;
    mapped.deadline = item.targetDate;
    
    if (mapped.category === 'FINANCE') {
      mapped.category = 'FINANCIAL';
    } else if (mapped.category === 'PERSONAL') {
      mapped.category = 'LIFE';
    }

    mapped.notes = '';
    mapped.color = '#6366f1';
    mapped.icon = 'target';

    if (item.description) {
      try {
        const parsed = JSON.parse(item.description);
        if (parsed && typeof parsed === 'object') {
          if (parsed.notes !== undefined) mapped.notes = parsed.notes;
          if (parsed.color !== undefined) mapped.color = parsed.color;
          if (parsed.icon !== undefined) mapped.icon = parsed.icon;
        }
      } catch (e) {
        mapped.notes = item.description;
      }
    }

    if (mapped.milestones && Array.isArray(mapped.milestones)) {
      mapped.milestones = mapped.milestones.map((m: any) => ({
        ...m,
        completed: m.isCompleted
      }));
    }

    return mapped;
  }

  override async create(data: any): Promise<any> {
    const mappedInput = this.mapInput(data);
    const result = await super.create(mappedInput);
    return this.mapOutput(result);
  }

  override async update(id: string | number, data: any): Promise<any> {
    const existing = await this.prisma.goal.findUnique({ where: { id: id as string } });
    let existingDesc: any = {};
    if (existing && existing.description) {
      try {
        const parsed = JSON.parse(existing.description);
        if (parsed && typeof parsed === 'object') {
          existingDesc = parsed;
        }
      } catch (e) {
        existingDesc.notes = existing.description;
      }
    }

    const mapped = { ...data };
    if (mapped.name !== undefined) {
      mapped.title = mapped.name;
      delete mapped.name;
    }
    if (mapped.targetAmount !== undefined) {
      mapped.targetValue = mapped.targetAmount;
      delete mapped.targetAmount;
    }
    if (mapped.currentAmount !== undefined) {
      mapped.currentValue = mapped.currentAmount;
      delete mapped.currentAmount;
    }
    if (mapped.deadline !== undefined) {
      mapped.targetDate = mapped.deadline;
      delete mapped.deadline;
    }
    if (mapped.category === 'FINANCIAL') {
      mapped.category = 'FINANCE';
    } else if (mapped.category === 'LIFE') {
      mapped.category = 'PERSONAL';
    }

    if (mapped.notes !== undefined) existingDesc.notes = mapped.notes;
    if (mapped.color !== undefined) existingDesc.color = mapped.color;
    if (mapped.icon !== undefined) existingDesc.icon = mapped.icon;

    mapped.description = JSON.stringify(existingDesc);
    delete mapped.notes;
    delete mapped.color;
    delete mapped.icon;

    const result = await super.update(id, mapped);
    return this.mapOutput(result);
  }

  async findAllByUserId(userId: string) {
    const results = await this.prisma.goal.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { milestones: { orderBy: { order: 'asc' } } },
    });
    return results.map(item => this.mapOutput(item));
  }

  async findByIdAndUser(id: string, userId: string) {
    const result = await this.prisma.goal.findFirst({
      where: { id, userId },
      include: { milestones: { orderBy: { order: 'asc' } } },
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
