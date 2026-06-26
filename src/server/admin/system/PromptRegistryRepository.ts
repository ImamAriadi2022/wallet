import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { PromptRegistry, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class PromptRegistryRepository extends BaseRepository<PromptRegistry, Prisma.PromptRegistryUncheckedCreateInput, Prisma.PromptRegistryUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.promptRegistry);
  }

  async findActiveByName(name: string) {
    return this.prisma.promptRegistry.findFirst({
      where: { name, isActive: true },
    });
  }
}
