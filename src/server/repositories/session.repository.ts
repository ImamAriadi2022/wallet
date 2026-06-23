import { BaseRepository } from './base.repository';
import { Session, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class SessionRepository extends BaseRepository<Session, Prisma.SessionUncheckedCreateInput, Prisma.SessionUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.session);
  }

  async findActiveByUserId(userId: string): Promise<Session[]> {
    return this.prisma.session.findMany({
      where: { userId, isActive: true, expiresAt: { gt: new Date() } },
    });
  }
}
