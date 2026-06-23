import { BaseRepository } from './base.repository';
import { PromptRegistry, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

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
