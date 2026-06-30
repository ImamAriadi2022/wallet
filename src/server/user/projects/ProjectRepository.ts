import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Project, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class ProjectRepository extends BaseRepository<Project, Prisma.ProjectCreateInput, Prisma.ProjectUpdateInput> {
  constructor() {
    super(prisma, prisma.project);
  }

  private serializeToDescription(data: any): any {
    const result = { ...data };
    const extra: Record<string, any> = {};
    if (result.description !== undefined) extra.description = result.description;
    if (result.color !== undefined) extra.color = result.color;
    if (result.progress !== undefined) extra.progress = result.progress;
    if (Object.keys(extra).length > 0) {
      result.description = JSON.stringify(extra);
    }
    delete result.color;
    delete result.progress;
    return result;
  }

  private deserializeFromDescription(item: any): any {
    if (!item) return item;
    const mapped = { ...item };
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
    const mapped = this.serializeToDescription(data);
    const result = await super.create(mapped);
    return this.deserializeFromDescription(result);
  }

  override async update(id: string | number, data: any): Promise<any> {
    const existing = await this.prisma.project.findUnique({ where: { id: id as string } });
    let existingExtra: Record<string, any> = {};
    if (existing?.description) {
      try {
        const parsed = JSON.parse(existing.description);
        if (parsed && typeof parsed === 'object') {
          existingExtra = parsed;
        }
      } catch (e) {}
    }

    const mapped = { ...data };
    if (mapped.description !== undefined) existingExtra.description = mapped.description;
    if (mapped.color !== undefined) existingExtra.color = mapped.color;
    if (mapped.progress !== undefined) existingExtra.progress = mapped.progress;

    mapped.description = JSON.stringify(existingExtra);
    delete mapped.color;
    delete mapped.progress;

    const result = await super.update(id, mapped);
    return this.deserializeFromDescription(result);
  }

  async findAllByUserId(userId: string) {
    const memberships = await this.prisma.teamMember.findMany({
      where: { userId }
    });
    const teamIds = memberships.map(m => m.teamId);

    const ownedTeams = await this.prisma.team.findMany({
      where: { ownerId: userId },
      select: { id: true }
    });
    const ownedTeamIds = ownedTeams.map(t => t.id);

    const allTeamIds = Array.from(new Set([...teamIds, ...ownedTeamIds]));

    const results = await this.prisma.project.findMany({
      where: {
        OR: [
          { userId },
          { teamId: { in: allTeamIds } }
        ]
      },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { tasks: true } } },
    });
    return results.map(item => {
      const mapped = this.deserializeFromDescription(item);
      mapped.taskCount = (item as any)._count?.tasks ?? 0;
      return mapped;
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    const memberships = await this.prisma.teamMember.findMany({
      where: { userId }
    });
    const teamIds = memberships.map(m => m.teamId);

    const ownedTeams = await this.prisma.team.findMany({
      where: { ownerId: userId },
      select: { id: true }
    });
    const ownedTeamIds = ownedTeams.map(t => t.id);

    const allTeamIds = Array.from(new Set([...teamIds, ...ownedTeamIds]));

    const result = await this.prisma.project.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { teamId: { in: allTeamIds } }
        ]
      },
      include: { _count: { select: { tasks: true } } },
    });
    if (!result) return null;
    const mapped = this.deserializeFromDescription(result);
    mapped.taskCount = (result as any)._count?.tasks ?? 0;
    return mapped;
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
