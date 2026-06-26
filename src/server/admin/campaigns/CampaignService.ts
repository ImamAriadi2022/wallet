import { CampaignRepository } from "@/server/admin/campaigns/CampaignRepository";

export class CampaignService {
  private repository: CampaignRepository;

  constructor() {
    this.repository = new CampaignRepository();
  }

  async getAll() {
    return this.repository.findMany({ orderBy: { createdAt: 'desc' } });
  }

  async getActive() {
    return this.repository.findActive();
  }

  async getById(id: string) {
    return this.repository.findUnique({ where: { id } });
  }

  async create(data: any) {
    return this.repository.create(data);
  }

  async update(id: string, data: any) {
    const existing = await this.repository.findUnique({ where: { id } });
    if (!existing) return null;
    return this.repository.update(id, data);
  }

  async delete(id: string) {
    const existing = await this.repository.findUnique({ where: { id } });
    if (!existing) return null;
    return this.repository.delete(id);
  }
}
