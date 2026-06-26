import { PromptRegistryRepository } from "@/server/admin/system/PromptRegistryRepository";
import { AppError } from "@/server/shared/errors/AppError";

export class PromptRegistryService {
  private repository: PromptRegistryRepository;

  constructor() {
    this.repository = new PromptRegistryRepository();
  }

  async getAll() {
    return this.repository.findMany({ orderBy: { name: 'asc' } });
  }

  async getById(id: string) {
    const prompt = await this.repository.findUnique({ where: { id } });
    if (!prompt) throw new AppError(404, 'Prompt not found');
    return prompt;
  }

  async getActivePrompt(name: string) {
    const prompt = await this.repository.findActiveByName(name);
    if (!prompt) throw new AppError(404, `No active prompt found for "${name}"`);
    return prompt;
  }

  async create(data: any) {
    const existing = await this.repository.findFirst({ where: { name: data.name } });
    if (existing) throw new AppError(409, 'Prompt with this name already exists');
    return this.repository.create(data);
  }

  async update(id: string, data: any) {
    const prompt = await this.repository.findUnique({ where: { id } });
    if (!prompt) throw new AppError(404, 'Prompt not found');
    if (data.version) data.version = prompt.version + 1;
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const prompt = await this.repository.findUnique({ where: { id } });
    if (!prompt) throw new AppError(404, 'Prompt not found');
    return this.repository.delete(id);
  }
}
