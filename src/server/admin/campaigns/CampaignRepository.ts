import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Campaign, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class CampaignRepository extends BaseRepository<Campaign, Prisma.CampaignUncheckedCreateInput, Prisma.CampaignUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.campaign);
  }

  private async checkAndSeed() {
    // Disabled auto-seeding to ensure campaign syncs only with actual admin creations
    return;
    try {
      const count = await this.prisma.campaign.count();
      if (count === 0) {
        const seeds = [
          {
            title: 'Q3 2026 Feedback',
            type: 'FEEDBACK',
            status: 'ACTIVE',
            priority: 1,
            audience: 'ALL_USERS',
            frequency: 'IMMEDIATELY',
            startsAt: '2026-06-01T00:00:00.000Z',
            endsAt: '2026-12-31T23:59:59.000Z',
            link: '/pengaturan',
            description: 'Bantu kami meningkatkan kualitas aplikasi ini.'
          },
          {
            title: 'Travel Experience Testimonial',
            type: 'TESTIMONIAL',
            status: 'ACTIVE',
            priority: 2,
            audience: 'USERS_WITHOUT_TESTIMONIAL',
            frequency: 'AFTER_3_DAYS',
            startsAt: '2026-06-01T00:00:00.000Z',
            endsAt: '2026-12-31T23:59:59.000Z',
            link: '/testimoni',
            description: 'Bagikan pengalaman Anda menggunakan fitur Travel.'
          },
          {
            title: 'Roadmap Voting Q3',
            type: 'ROADMAP_VOTING',
            status: 'ACTIVE',
            priority: 3,
            audience: 'ALL_USERS',
            frequency: 'AFTER_7_DAYS',
            startsAt: '2026-06-01T00:00:00.000Z',
            endsAt: '2026-12-31T23:59:59.000Z',
            link: '/campaigns',
            description: 'Ikuti voting fitur masa depan kami.'
          }
        ];
        for (const s of seeds) {
          await this.create(s);
        }
      }
    } catch (e) {
      console.error('Error seeding campaigns:', e);
    }
  }

  private mapInput(data: any): any {
    if (!data) return data;
    const mapped = { ...data };
    
    const title = mapped.title || mapped.name || 'Untitled';
    const type = mapped.type || 'FEEDBACK';
    const isActive = mapped.status === 'ACTIVE' || mapped.isActive === true;
    const startsAt = mapped.startsAt || mapped.startDate || null;
    const endsAt = mapped.endsAt || mapped.endDate || null;
    const audience = mapped.audience || mapped.targetAudience || 'ALL_USERS';

    const dbInput: any = {
      type,
      isActive,
      startDate: startsAt ? new Date(startsAt) : null,
      endDate: endsAt ? new Date(endsAt) : null,
      targetAudience: audience,
    };

    const payload = {
      title,
      description: mapped.description || '',
      status: mapped.status || (isActive ? 'ACTIVE' : 'DRAFT'),
      priority: mapped.priority || 1,
      frequency: mapped.frequency || 'IMMEDIATELY',
      customDays: mapped.customDays || null,
      link: mapped.link || '',
      resubmissionPolicy: mapped.resubmissionPolicy || 'DISABLED',
      reminderEnabled: mapped.reminderEnabled || false,
      reminderTime1: mapped.reminderTime1 || '12:00',
      reminderTime2: mapped.reminderTime2 || '21:00',
      ...mapped
    };

    dbInput.name = JSON.stringify(payload);
    return dbInput;
  }

  private mapOutput(item: any): any {
    if (!item) return item;
    const mapped = { ...item } as any;
    
    mapped.title = item.name;
    mapped.description = '';
    mapped.status = item.isActive ? 'ACTIVE' : 'DRAFT';
    mapped.priority = 1;
    mapped.audience = item.targetAudience;
    mapped.frequency = 'IMMEDIATELY';
    mapped.customDays = null;
    mapped.startsAt = item.startDate;
    mapped.endsAt = item.endDate;
    mapped.link = '';
    mapped.resubmissionPolicy = 'DISABLED';
    mapped.reminderEnabled = false;
    mapped.reminderTime1 = '12:00';
    mapped.reminderTime2 = '21:00';

    if (item.name) {
      try {
        const parsed = JSON.parse(item.name);
        if (parsed && typeof parsed === 'object') {
          Object.assign(mapped, parsed);
        }
      } catch (e) {
        mapped.title = item.name;
      }
    }
    
    mapped.startsAt = mapped.startsAt || item.startDate;
    mapped.endsAt = mapped.endsAt || item.endDate;
    mapped.audience = mapped.audience || item.targetAudience;
    
    return mapped;
  }

  override async create(data: any): Promise<any> {
    const mappedInput = this.mapInput(data);
    const result = await super.create(mappedInput);
    return this.mapOutput(result);
  }

  override async update(id: string | number, data: any): Promise<any> {
    const existing = await this.prisma.campaign.findUnique({ where: { id: id as string } });
    let existingPayload: any = {};
    if (existing && existing.name) {
      try {
        const parsed = JSON.parse(existing.name);
        if (parsed && typeof parsed === 'object') {
          existingPayload = parsed;
        }
      } catch (e) {
        existingPayload.title = existing.name;
      }
    }

    const mapped = { ...data };
    const merged = { ...existingPayload, ...mapped };
    
    const isActive = merged.status === 'ACTIVE' || merged.isActive === true;
    const startsAt = merged.startsAt || merged.startDate || null;
    const endsAt = merged.endsAt || merged.endDate || null;
    const audience = merged.audience || merged.targetAudience || 'ALL_USERS';

    const dbInput: any = {
      type: merged.type || 'FEEDBACK',
      isActive,
      startDate: startsAt ? new Date(startsAt) : null,
      endDate: endsAt ? new Date(endsAt) : null,
      targetAudience: audience,
      name: JSON.stringify(merged)
    };

    const result = await super.update(id, dbInput);
    return this.mapOutput(result);
  }

  async findActive() {
    await this.checkAndSeed();
    const now = new Date();
    const results = await this.prisma.campaign.findMany({
      where: { isActive: true, AND: [{ OR: [{ startDate: null }, { startDate: { lte: now } }] }, { OR: [{ endDate: null }, { endDate: { gte: now } }] }] },
      orderBy: { createdAt: 'desc' },
    });
    return results.map(item => this.mapOutput(item));
  }

  override async findMany(args?: any): Promise<any[]> {
    await this.checkAndSeed();
    const results = await super.findMany(args);
    return results.map(item => this.mapOutput(item));
  }

  override async findFirst(args?: any): Promise<any | null> {
    await this.checkAndSeed();
    const result = await super.findFirst(args);
    return this.mapOutput(result);
  }

  override async findUnique(args: any): Promise<any | null> {
    const result = await super.findUnique(args);
    return this.mapOutput(result);
  }
}
