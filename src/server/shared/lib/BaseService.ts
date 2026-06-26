import { BaseRepository } from "@/server/shared/lib/BaseRepository";

/**
 * Generic service pattern delegating standard actions to repository layer.
 */
export class BaseService<T, CreateInput, UpdateInput> {
  constructor(protected repository: BaseRepository<T, CreateInput, UpdateInput>) {}

  async getAll(args?: any): Promise<T[]> {
    return this.repository.findMany(args);
  }

  async getById(id: string | number): Promise<T | null> {
    return this.repository.findUnique({ where: { id } });
  }

  async create(data: CreateInput): Promise<T> {
    return this.repository.create(data);
  }

  async update(id: string | number, data: UpdateInput): Promise<T> {
    return this.repository.update(id, data);
  }

  async delete(id: string | number): Promise<T> {
    return this.repository.delete(id);
  }
}
