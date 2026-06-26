import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Profile, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class ProfileRepository extends BaseRepository<Profile, Prisma.ProfileCreateInput, Prisma.ProfileUpdateInput> {
  constructor() {
    super(prisma, prisma.profile);
  }

  async findByUserId(userId: string): Promise<Profile | null> {
    return this.prisma.profile.findUnique({
      where: { userId },
    });
  }

  async upsert(userId: string, data: Prisma.ProfileUpdateInput): Promise<Profile> {
    return this.prisma.profile.upsert({
      where: { userId },
      create: { userId, ...data } as any,
      update: data,
    });
  }
}
