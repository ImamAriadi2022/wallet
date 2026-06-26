import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Session, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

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
