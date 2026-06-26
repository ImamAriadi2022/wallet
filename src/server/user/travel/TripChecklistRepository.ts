import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { TripChecklist, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class TripChecklistRepository extends BaseRepository<TripChecklist, Prisma.TripChecklistUncheckedCreateInput, Prisma.TripChecklistUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.tripChecklist);
  }

  async findByTripId(tripId: string) {
    return this.prisma.tripChecklist.findMany({
      where: { tripId },
      orderBy: { createdAt: 'asc' },
    });
  }

  async findByIdAndTrip(id: string, tripId: string) {
    return this.prisma.tripChecklist.findFirst({
      where: { id, tripId },
    });
  }
}
