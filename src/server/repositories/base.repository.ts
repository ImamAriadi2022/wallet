import { PrismaClient } from '@prisma/client';

/**
 * Generic repository implementation mapping standard database operations to Prisma delegates.
 */
export class BaseRepository<T, CreateInput, UpdateInput> {
  constructor(
    protected prisma: PrismaClient,
    protected modelDelegate: any
  ) {}

  async findMany(args?: any): Promise<T[]> {
    return this.modelDelegate.findMany(args);
  }

  async findUnique(args: any): Promise<T | null> {
    return this.modelDelegate.findUnique(args);
  }

  async findFirst(args?: any): Promise<T | null> {
    return this.modelDelegate.findFirst(args);
  }

  async create(data: CreateInput): Promise<T> {
    return this.modelDelegate.create({ data });
  }

  async update(id: string | number, data: UpdateInput): Promise<T> {
    return this.modelDelegate.update({
      where: { id },
      data,
    });
  }

  async delete(id: string | number): Promise<T> {
    return this.modelDelegate.delete({
      where: { id },
    });
  }

  async count(args?: any): Promise<number> {
    return this.modelDelegate.count(args);
  }
}
