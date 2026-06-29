import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { Trip, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class TripRepository extends BaseRepository<Trip, Prisma.TripUncheckedCreateInput, Prisma.TripUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.trip);
  }

  async findAllByUserId(userId: string) {
    return this.prisma.trip.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        checklists: true,
        research: true,
        agendas: { orderBy: { agendaDate: 'asc' } },
        review: true,
      },
    });
  }

  async findByIdAndUser(id: string, userId: string) {
    return this.prisma.trip.findFirst({
      where: { id, userId },
      include: {
        checklists: true,
        research: true,
        agendas: { orderBy: { agendaDate: 'asc' } },
        review: true,
      },
    });
  }
}
