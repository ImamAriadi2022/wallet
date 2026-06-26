import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Trip, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class TripRepository extends BaseRepository<Trip, Prisma.TripUncheckedCreateInput, Prisma.TripUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.trip);
  }

  private mapInput(data: any): any {
    if (!data) return data;
    const mapped = { ...data };
    if (mapped.name !== undefined) {
      mapped.title = mapped.name;
      delete mapped.name;
    }
    if (mapped.spent !== undefined) {
      mapped.actualExpense = mapped.spent;
      delete mapped.spent;
    }
    if (mapped.savings !== undefined) {
      mapped.savedAmount = mapped.savings;
      delete mapped.savings;
    }
    if (mapped.status !== undefined) {
      mapped.status = mapped.status.toUpperCase();
      if (mapped.status === 'ARCHIVED') {
        mapped.status = 'CANCELLED';
      }
    }
    return mapped;
  }

  private mapOutput(item: any): any {
    if (!item) return item;
    const mapped = { ...item } as any;
    mapped.name = item.title;
    mapped.spent = item.actualExpense;
    mapped.savings = item.savedAmount;

    const statusMap: Record<string, string> = {
      'PLANNING': 'Planning',
      'SAVING': 'Saving',
      'READY': 'Ready',
      'ACTIVE': 'Active',
      'COMPLETED': 'Completed',
      'CANCELLED': 'Archived',
    };
    mapped.status = statusMap[item.status] || 'Planning';

    if (mapped.agendas) {
      mapped.agenda = mapped.agendas;
    }
    if (mapped.checklists) {
      mapped.checklist = mapped.checklists;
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

  async findAllByUserId(userId: string) {
    const results = await this.prisma.trip.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        checklists: true,
        research: true,
        agendas: { orderBy: { agendaDate: 'asc' } },
        review: true,
      },
    });
    return results.map(item => this.mapOutput(item));
  }

  async findByIdAndUser(id: string, userId: string) {
    const result = await this.prisma.trip.findFirst({
      where: { id, userId },
      include: {
        checklists: true,
        research: true,
        agendas: { orderBy: { agendaDate: 'asc' } },
        review: true,
      },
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
