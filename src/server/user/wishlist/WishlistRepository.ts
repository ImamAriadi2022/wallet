import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Wishlist, Prisma, WishlistLink } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";
import { WishlistResponseDTO, MarketplaceLinkDTO, OfflineStoreDTO } from "@/shared/dto/wishlist/WishlistDTO";

type NotesBlob = {
  notes?: string;
  marketplaceLinks?: MarketplaceLinkDTO[];
  offlineStore?: OfflineStoreDTO | null;
};

function encodeNotes(notes: string | null | undefined, marketplaceLinks?: MarketplaceLinkDTO[], offlineStore?: OfflineStoreDTO | null): string {
  const blob: NotesBlob = {};
  if (notes !== undefined && notes !== null) blob.notes = notes;
  if (marketplaceLinks !== undefined) blob.marketplaceLinks = marketplaceLinks;
  if (offlineStore !== undefined) blob.offlineStore = offlineStore ?? null;
  return JSON.stringify(blob);
}

function decodeNotes(raw: string | null): { notes: string | null; marketplaceLinks: MarketplaceLinkDTO[]; offlineStore: OfflineStoreDTO | null } {
  if (!raw) return { notes: null, marketplaceLinks: [], offlineStore: null };
  try {
    const parsed = JSON.parse(raw) as NotesBlob;
    return {
      notes: parsed.notes ?? null,
      marketplaceLinks: Array.isArray(parsed.marketplaceLinks) ? parsed.marketplaceLinks : [],
      offlineStore: parsed.offlineStore ?? null,
    };
  } catch {
    return { notes: raw, marketplaceLinks: [], offlineStore: null };
  }
}

function toResponse(item: Wishlist & { links?: WishlistLink[] }): WishlistResponseDTO {
  const decoded = decodeNotes(item.notes);
  return {
    id: item.id,
    userId: item.userId,
    title: item.title,
    description: item.description,
    targetPrice: item.targetPrice,
    currentPrice: item.currentPrice,
    savedAmount: item.savedAmount,
    priority: item.priority,
    status: item.status,
    purchaseTargetDate: item.purchaseTargetDate,
    storeName: item.storeName,
    storeType: item.storeType,
    storeLocation: item.storeLocation,
    notes: decoded.notes,
    marketplaceLinks: decoded.marketplaceLinks,
    offlineStore: decoded.offlineStore,
    links: (item.links ?? []).map(l => ({
      id: l.id,
      platform: l.platform,
      url: l.url,
    })),
    createdAt: item.createdAt,
    updatedAt: item.updatedAt,
  };
}

export class WishlistRepository extends BaseRepository<Wishlist, Prisma.WishlistUncheckedCreateInput, Prisma.WishlistUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.wishlist);
  }

  override async create(data: any): Promise<WishlistResponseDTO> {
    const { marketplaceLinks, offlineStore, ...rest } = data;
    const notes = encodeNotes(rest.notes, marketplaceLinks, offlineStore);
    const result = await super.create({ ...rest, notes });
    return toResponse(result);
  }

  override async update(id: string | number, data: any): Promise<WishlistResponseDTO> {
    const existing = await this.prisma.wishlist.findUnique({ where: { id: id as string } });
    const existingDecoded = existing ? decodeNotes(existing.notes) : { notes: null, marketplaceLinks: [], offlineStore: null };

    const { marketplaceLinks, offlineStore, ...rest } = data;

    const mergedNotes = rest.notes !== undefined ? rest.notes : existingDecoded.notes;
    const mergedMarketplaceLinks = marketplaceLinks !== undefined ? marketplaceLinks : existingDecoded.marketplaceLinks;
    const mergedOfflineStore = offlineStore !== undefined ? offlineStore : existingDecoded.offlineStore;

    const notes = encodeNotes(mergedNotes, mergedMarketplaceLinks, mergedOfflineStore);
    const result = await super.update(id, { ...rest, notes });
    return toResponse(result);
  }

  async findAllByUserId(userId: string): Promise<WishlistResponseDTO[]> {
    const results = await this.prisma.wishlist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { links: true },
    });
    return results.map(item => toResponse(item));
  }

  async findByIdAndUser(id: string, userId: string): Promise<WishlistResponseDTO | null> {
    const result = await this.prisma.wishlist.findFirst({
      where: { id, userId },
      include: { links: true },
    });
    return result ? toResponse(result) : null;
  }

  override async findMany(args?: any): Promise<WishlistResponseDTO[]> {
    const results = await super.findMany(args);
    return results.map(item => toResponse(item));
  }

  override async findFirst(args?: any): Promise<WishlistResponseDTO | null> {
    const result = await super.findFirst(args);
    return result ? toResponse(result) : null;
  }

  override async findUnique(args: any): Promise<WishlistResponseDTO | null> {
    const result = await super.findUnique(args);
    return result ? toResponse(result) : null;
  }
}
