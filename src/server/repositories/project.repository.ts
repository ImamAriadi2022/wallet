import { BaseRepository } from './base.repository';
import { Project, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class ProjectRepository extends BaseRepository<Project, Prisma.ProjectCreateInput, Prisma.ProjectUpdateInput> {
  constructor() {
    super(prisma, prisma.project);
  }

  async findAllByUserId(userId: string) {
    return this.prisma.project.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { _count: { select: { tasks: true } } },
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.project.findFirst({
      where: { id, userId },
      include: { _count: { select: { tasks: true } } },
    });
  }
}
