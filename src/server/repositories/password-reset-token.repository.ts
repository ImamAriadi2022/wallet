import { BaseRepository } from './base.repository';
import { PasswordResetToken, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class PasswordResetTokenRepository extends BaseRepository<PasswordResetToken, Prisma.PasswordResetTokenCreateInput, Prisma.PasswordResetTokenUpdateInput> {
  constructor() {
    super(prisma, prisma.passwordResetToken);
  }

  async findActiveByHash(tokenHash: string): Promise<PasswordResetToken | null> {
    return this.prisma.passwordResetToken.findFirst({
      where: { tokenHash, expiresAt: { gt: new Date() } },
    });
  }
}
