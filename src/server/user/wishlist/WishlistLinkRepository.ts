import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { WishlistLink, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class WishlistLinkRepository extends BaseRepository<WishlistLink, Prisma.WishlistLinkUncheckedCreateInput, Prisma.WishlistLinkUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.wishlistLink);
  }

  async findByWishlistId(wishlistId: string) {
    return this.prisma.wishlistLink.findMany({
      where: { wishlistId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findByIdAndWishlist(id: string, wishlistId: string) {
    return this.prisma.wishlistLink.findFirst({
      where: { id, wishlistId },
    });
  }
}
