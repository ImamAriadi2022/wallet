import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Project, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class ProjectRepository extends BaseRepository<Project, Prisma.ProjectCreateInput, Prisma.ProjectUpdateInput> {
  constructor() {
    super(prisma, prisma.project);
  }

  private mapInput(data: any): any {
    if (!data) return data;
    const mapped = { ...data };
    if (mapped.title !== undefined) {
      mapped.name = mapped.title;
      delete mapped.title;
    }
    const descObj: any = {};
    if (mapped.description !== undefined) descObj.description = mapped.description;
    if (mapped.color !== undefined) descObj.color = mapped.color;
    if (mapped.progress !== undefined) descObj.progress = mapped.progress;
    
    mapped.description = JSON.stringify(descObj);
    delete mapped.color;
    delete mapped.progress;
    return mapped;
  }

  private mapOutput(item: any): any {
    if (!item) return item;
    const mapped = { ...item } as any;
    mapped.title = item.name;
    mapped.color = '#6366f1';
    mapped.progress = 0;
    mapped.description = item.description || '';
    
    if (item.description) {
      try {
        const parsed = JSON.parse(item.description);
        if (parsed && typeof parsed === 'object') {
          if (parsed.color !== undefined) mapped.color = parsed.color;
          if (parsed.progress !== undefined) mapped.progress = parsed.progress;
          if (parsed.description !== undefined) mapped.description = parsed.description;
        }
      } catch (e) {}
    }
    return mapped;
  }

  override async create(data: any): Promise<any> {
    const mappedInput = this.mapInput(data);
    const result = await super.create(mappedInput);
    return this.mapOutput(result);
  }

  override async update(id: string | number, data: any): Promise<any> {
    const existing = await this.prisma.project.findUnique({ where: { id: id as string } });
    let existingDesc: any = {};
    if (existing && existing.description) {
      try {
        const parsed = JSON.parse(existing.description);
        if (parsed && typeof parsed === 'object') {
          existingDesc = parsed;
        }
      } catch (e) {}
    }
    
    const mapped = { ...data };
    if (mapped.title !== undefined) {
      mapped.name = mapped.title;
      delete mapped.title;
    }
    if (mapped.description !== undefined) existingDesc.description = mapped.description;
    if (mapped.color !== undefined) existingDesc.color = mapped.color;
    if (mapped.progress !== undefined) existingDesc.progress = mapped.progress;
    
    mapped.description = JSON.stringify(existingDesc);
    delete mapped.color;
    delete mapped.progress;
    
    const result = await super.update(id, mapped);
    return this.mapOutput(result);
  }

  async findAllByUserId(userId: string) {
    const results = await this.prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { tasks: true } } },
    });
    return results.map(item => this.mapOutput(item));
  }

  async findByIdAndUser(id: string, userId: string) {
    const result = await this.prisma.project.findFirst({
      where: { id, userId },
      include: { _count: { select: { tasks: true } } },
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
