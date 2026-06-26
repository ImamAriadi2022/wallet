import { PrismaClient } from '@prisma/client';
import { logger } from "@/server/shared/logger/Logger";

function getModelName(delegate: any): string {
  if (delegate?.name) return delegate.name;
  const str = delegate?.toString?.() || '';
  const match = str.match(/PrismaClient\/(\w+)/);
  return match ? match[1] : 'unknown';
}

function sanitizeArgs(args: any): any {
  if (!args || typeof args !== 'object') return args;
  const sanitized = { ...args };
  const sensitiveKeys = ['password', 'token', 'secret', 'pin', 'credential'];
  for (const key of Object.keys(sanitized)) {
    if (sensitiveKeys.some(k => key.toLowerCase().includes(k))) {
      sanitized[key] = '***REDACTED***';
    } else if (typeof sanitized[key] === 'object' && sanitized[key] !== null) {
      sanitized[key] = sanitizeArgs(sanitized[key]);
    }
  }
  return sanitized;
}

/**
 * Generic repository implementation mapping standard database operations to Prisma delegates.
 */
export class BaseRepository<T, CreateInput, UpdateInput> {
  protected modelName: string;

  constructor(
    protected prisma: PrismaClient,
    protected modelDelegate: any
  ) {
    this.modelName = getModelName(modelDelegate);
  }

  async findMany(args?: any): Promise<T[]> {
    const start = Date.now();
    const result = await this.modelDelegate.findMany(args);
    logger.info('DB', `${this.modelName}.findMany`, {
      duration: `${Date.now() - start}ms`,
      count: result?.length ?? 0,
      args: sanitizeArgs(args),
    });
    return result;
  }

  async findUnique(args: any): Promise<T | null> {
    const start = Date.now();
    const result = await this.modelDelegate.findUnique(args);
    logger.info('DB', `${this.modelName}.findUnique`, {
      duration: `${Date.now() - start}ms`,
      found: !!result,
      args: sanitizeArgs(args),
    });
    return result;
  }

  async findFirst(args?: any): Promise<T | null> {
    const start = Date.now();
    const result = await this.modelDelegate.findFirst(args);
    logger.info('DB', `${this.modelName}.findFirst`, {
      duration: `${Date.now() - start}ms`,
      found: !!result,
      args: sanitizeArgs(args),
    });
    return result;
  }

  async create(data: CreateInput): Promise<T> {
    const start = Date.now();
    const result = await this.modelDelegate.create({ data });
    logger.info('DB', `${this.modelName}.create`, {
      duration: `${Date.now() - start}ms`,
      id: (result as any)?.id,
    });
    return result;
  }

  async update(id: string | number, data: UpdateInput): Promise<T> {
    const start = Date.now();
    const result = await this.modelDelegate.update({
      where: { id },
      data,
    });
    logger.info('DB', `${this.modelName}.update`, {
      duration: `${Date.now() - start}ms`,
      id,
    });
    return result;
  }

  async delete(id: string | number): Promise<T> {
    const start = Date.now();
    const result = await this.modelDelegate.delete({
      where: { id },
    });
    logger.info('DB', `${this.modelName}.delete`, {
      duration: `${Date.now() - start}ms`,
      id,
    });
    return result;
  }

  async count(args?: any): Promise<number> {
    const start = Date.now();
    const result = await this.modelDelegate.count(args);
    logger.info('DB', `${this.modelName}.count`, {
      duration: `${Date.now() - start}ms`,
      result,
      args: sanitizeArgs(args),
    });
    return result;
  }
}
