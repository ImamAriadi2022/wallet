import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { TaskLabel, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class TaskLabelRepository extends BaseRepository<TaskLabel, Prisma.TaskLabelCreateInput, Prisma.TaskLabelUpdateInput> {
  constructor() {
    super(prisma, prisma.taskLabel);
  }

  async findAllByUserId(userId: string) {
    return this.prisma.taskLabel.findMany({
      where: { userId },
      orderBy: { name: 'asc' },
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.taskLabel.findFirst({
      where: { id, userId },
    });
  }
}
