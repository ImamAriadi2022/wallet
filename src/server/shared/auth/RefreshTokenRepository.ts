import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { RefreshToken, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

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
