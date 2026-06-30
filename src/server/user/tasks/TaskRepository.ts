import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Task, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export interface TaskFilter {
  userId: string;
  status?: string;
  priority?: string;
  projectId?: string;
  teamId?: string;
  labelId?: string;
  startDate?: string;
  endDate?: string;
  q?: string;
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export class TaskRepository extends BaseRepository<Task, Prisma.TaskUncheckedCreateInput, Prisma.TaskUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.task);
  }

  async findWithFilters(filter: TaskFilter) {
    const { userId, status, priority, projectId, teamId, labelId, startDate, endDate, q, page = 1, limit = 10, sortBy = 'createdAt', sortOrder = 'desc' } = filter;

    const memberships = await this.prisma.teamMember.findMany({
      where: { userId }
    });
    const userTeamIds = memberships.map(m => m.teamId);

    const where: any = {};
    if (teamId) {
      if (!userTeamIds.includes(teamId)) {
        where.teamId = 'NON_EXISTENT';
      } else {
        where.teamId = teamId;
      }
    } else {
      where.OR = [
        { userId },
        { teamId: { in: userTeamIds } }
      ];
    }

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (projectId) where.projectId = projectId;
    if (startDate || endDate) {
      where.dueDate = {};
      if (startDate) where.dueDate.gte = new Date(startDate);
      if (endDate) where.dueDate.lte = new Date(endDate);
    }
    if (labelId) {
      where.labels = { some: { id: labelId } };
    }
    if (q) {
      where.OR = [
        { title: { contains: q } },
        { description: { contains: q } },
      ];
    }

    const skip = (page - 1) * limit;

    const [data, total] = await Promise.all([
      this.prisma.task.findMany({
        where,
        orderBy: { [sortBy]: sortOrder },
        skip,
        take: limit,
        include: {
          project: { select: { id: true, name: true } },
          labels: { select: { id: true, name: true, color: true } },
          assignee: { select: { id: true, name: true, username: true, avatar: true } },
          checklist: true,
        },
      }),
      this.prisma.task.count({ where }),
    ]);

    return {
      data,
      meta: { total, page, limit, totalPages: Math.ceil(total / limit) },
    };
  }

  async findByIdAndUser(id: string, userId: string) {
    const memberships = await this.prisma.teamMember.findMany({
      where: { userId }
    });
    const userTeamIds = memberships.map(m => m.teamId);

    return this.prisma.task.findFirst({
      where: {
        id,
        OR: [
          { userId },
          { teamId: { in: userTeamIds } }
        ]
      },
      include: {
        project: { select: { id: true, name: true } },
        labels: { select: { id: true, name: true, color: true } },
        assignee: { select: { id: true, name: true, username: true, avatar: true } },
        checklist: true,
      },
    });
  }

  async updateWithLabels(id: string, userId: string, data: any, labelIds?: string[]) {
    const task = await this.findByIdAndUser(id, userId);
    if (!task) return null;

    return this.prisma.task.update({
      where: { id },
      data: {
        ...data,
        ...(labelIds ? { labels: { set: labelIds.map(id => ({ id })) } } : {}),
      },
      include: {
        project: { select: { id: true, name: true } },
        labels: { select: { id: true, name: true, color: true } },
        assignee: { select: { id: true, name: true, username: true, avatar: true } },
        checklist: true,
      },
    });
  }
}
