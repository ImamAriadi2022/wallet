import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { TeamMember, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class TeamMemberRepository extends BaseRepository<TeamMember, Prisma.TeamMemberUncheckedCreateInput, Prisma.TeamMemberUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.teamMember);
  }

  async findByTeamId(teamId: string) {
    return this.prisma.teamMember.findMany({
      where: { teamId },
      include: { user: { select: { id: true, username: true, name: true, avatar: true } } },
    });
  }

  async findByUserId(userId: string) {
    return this.prisma.teamMember.findMany({
      where: { userId },
      include: {
        team: {
          include: {
            members: { include: { user: { select: { id: true, username: true, name: true, avatar: true } } } },
            projects: true,
            tasks: true,
            files: { include: { user: { select: { id: true, name: true, username: true } } } },
          }
        }
      },
    });
  }

  async findMembership(teamId: string, userId: string) {
    return this.prisma.teamMember.findUnique({
      where: { teamId_userId: { teamId, userId } },
    });
  }

  async countByTeamId(teamId: string) {
    return this.prisma.teamMember.count({ where: { teamId } });
  }
}
