import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Team, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";
import crypto from 'crypto';

export class TeamRepository extends BaseRepository<Team, Prisma.TeamUncheckedCreateInput, Prisma.TeamUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.team);
  }

  generateInviteCode(): string {
    return crypto.randomBytes(4).toString('hex').toUpperCase();
  }

  async findByInviteCode(inviteCode: string) {
    return this.prisma.team.findUnique({ where: { inviteCode } });
  }

  async findByOwnerId(ownerId: string) {
    return this.prisma.team.findMany({
      where: { ownerId, isActive: true },
      include: {
        members: { include: { user: { select: { id: true, username: true, name: true, avatar: true } } } },
        projects: true,
        tasks: true,
        files: { include: { user: { select: { id: true, name: true, username: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdWithMembers(id: string) {
    return this.prisma.team.findUnique({
      where: { id },
      include: {
        members: { include: { user: { select: { id: true, username: true, name: true, avatar: true } } } },
        projects: true,
        tasks: true,
        files: { include: { user: { select: { id: true, name: true, username: true } } } },
      },
    });
  }
}
