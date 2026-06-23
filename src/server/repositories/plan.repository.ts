import { BaseRepository } from './base.repository';
import { Plan, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class PlanRepository extends BaseRepository<Plan, Prisma.PlanUncheckedCreateInput, Prisma.PlanUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.plan);
  }

  async findBySlug(slug: string) {
    return this.prisma.plan.findUnique({ where: { slug } });
  }

  async findActive() {
    return this.prisma.plan.findMany({
      where: { isActive: true },
      orderBy: { price: 'asc' },
    });
  }
}
