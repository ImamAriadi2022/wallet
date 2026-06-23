import { BaseRepository } from './base.repository';
import { Wishlist, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class WishlistRepository extends BaseRepository<Wishlist, Prisma.WishlistUncheckedCreateInput, Prisma.WishlistUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.wishlist);
  }

  async findAllByUserId(userId: string) {
    return this.prisma.wishlist.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { links: true },
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.wishlist.findFirst({
      where: { id, userId },
      include: { links: true },
    });
  }
}
