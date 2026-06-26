import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Wishlist, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class WishlistRepository extends BaseRepository<Wishlist, Prisma.WishlistUncheckedCreateInput, Prisma.WishlistUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.wishlist);
  }

  private mapInput(data: any): any {
    if (!data) return data;
    const mapped = { ...data };
    if (mapped.name !== undefined) {
      mapped.title = mapped.name;
      delete mapped.name;
    }
    if (mapped.estimatedPrice !== undefined) {
      mapped.targetPrice = mapped.estimatedPrice;
      delete mapped.estimatedPrice;
    }
    if (mapped.category !== undefined) {
      mapped.storeType = mapped.category;
      delete mapped.category;
    }
    if (mapped.isPurchased !== undefined) {
      mapped.status = mapped.isPurchased ? 'PURCHASED' : (mapped.status || 'PLANNING');
      delete mapped.isPurchased;
    }

    const notesObj: any = {};
    if (mapped.notes !== undefined) notesObj.notes = mapped.notes;
    if (mapped.marketplaceLinks !== undefined) notesObj.marketplaceLinks = mapped.marketplaceLinks;
    if (mapped.offlineStore !== undefined) notesObj.offlineStore = mapped.offlineStore;

    mapped.notes = JSON.stringify(notesObj);
    delete mapped.marketplaceLinks;
    delete mapped.offlineStore;
    return mapped;
  }

  private mapOutput(item: any): any {
    if (!item) return item;
    const mapped = { ...item } as any;
    mapped.name = item.title;
    mapped.estimatedPrice = item.targetPrice;
    mapped.category = item.storeType || '';
    mapped.isPurchased = item.status === 'PURCHASED';

    mapped.notes = '';
    mapped.marketplaceLinks = [];
    mapped.offlineStore = undefined;

    if (item.notes) {
      try {
        const parsed = JSON.parse(item.notes);
        if (parsed && typeof parsed === 'object') {
          if (parsed.notes !== undefined) mapped.notes = parsed.notes;
          if (parsed.marketplaceLinks !== undefined) mapped.marketplaceLinks = parsed.marketplaceLinks;
          if (parsed.offlineStore !== undefined) mapped.offlineStore = parsed.offlineStore;
        }
      } catch (e) {
        mapped.notes = item.notes;
      }
    }
    return mapped;
  }

  override async create(data: any): Promise<any> {
    const mappedInput = this.mapInput(data);
    const result = await super.create(mappedInput);
    return this.mapOutput(result);
  }

  override async update(id: string | number, data: any): Promise<any> {
    const existing = await this.prisma.wishlist.findUnique({ where: { id: id as string } });
    let existingNotes: any = {};
    if (existing && existing.notes) {
      try {
        const parsed = JSON.parse(existing.notes);
        if (parsed && typeof parsed === 'object') {
          existingNotes = parsed;
        }
      } catch (e) {
        existingNotes.notes = existing.notes;
      }
    }

    const mapped = { ...data };
    if (mapped.name !== undefined) {
      mapped.title = mapped.name;
      delete mapped.name;
    }
    if (mapped.estimatedPrice !== undefined) {
      mapped.targetPrice = mapped.estimatedPrice;
      delete mapped.estimatedPrice;
    }
    if (mapped.category !== undefined) {
      mapped.storeType = mapped.category;
      delete mapped.category;
    }
    if (mapped.isPurchased !== undefined) {
      mapped.status = mapped.isPurchased ? 'PURCHASED' : (mapped.status || existing?.status || 'PLANNING');
      delete mapped.isPurchased;
    }

    if (mapped.notes !== undefined) existingNotes.notes = mapped.notes;
    if (mapped.marketplaceLinks !== undefined) existingNotes.marketplaceLinks = mapped.marketplaceLinks;
    if (mapped.offlineStore !== undefined) existingNotes.offlineStore = mapped.offlineStore;

    mapped.notes = JSON.stringify(existingNotes);
    delete mapped.marketplaceLinks;
    delete mapped.offlineStore;

    const result = await super.update(id, mapped);
    return this.mapOutput(result);
  }

  async findAllByUserId(userId: string) {
    const results = await this.prisma.wishlist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { links: true },
    });
    return results.map(item => this.mapOutput(item));
  }

  async findByIdAndUser(id: string, userId: string) {
    const result = await this.prisma.wishlist.findFirst({
      where: { id, userId },
      include: { links: true },
    });
    return this.mapOutput(result);
  }

  override async findMany(args?: any): Promise<any[]> {
    const results = await super.findMany(args);
    return results.map(item => this.mapOutput(item));
  }

  override async findFirst(args?: any): Promise<any | null> {
    const result = await super.findFirst(args);
    return this.mapOutput(result);
  }

  override async findUnique(args: any): Promise<any | null> {
    const result = await super.findUnique(args);
    return this.mapOutput(result);
  }
}
