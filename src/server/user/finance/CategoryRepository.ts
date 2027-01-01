import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Category, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class CategoryRepository extends BaseRepository<Category, Prisma.CategoryUncheckedCreateInput, Prisma.CategoryUpdateInput> {
  constructor() {
    super(prisma, prisma.category);
  }

  async findAllByUserId(userId: string, type?: string) {
    const where: any = { userId };
    if (type) where.type = type;
    return this.prisma.category.findMany({
      where,
      orderBy: { name: 'asc' },
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.category.findFirst({
      where: { id, userId },
    });
  }
}
