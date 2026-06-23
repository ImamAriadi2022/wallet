import { BaseRepository } from './base.repository';
import { RefreshToken, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class RefreshTokenRepository extends BaseRepository<RefreshToken, Prisma.RefreshTokenUncheckedCreateInput, Prisma.RefreshTokenUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.refreshToken);
  }

  async findActiveByHash(tokenHash: string): Promise<RefreshToken | null> {
    return this.prisma.refreshToken.findFirst({
      where: { tokenHash, revokedAt: null, expiresAt: { gt: new Date() } },
    });
  }
}
