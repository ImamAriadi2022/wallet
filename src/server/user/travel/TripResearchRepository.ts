import { BaseRepository } from "@/server/shared/lib/BaseRepository";
import { TripResearch, Prisma } from '@prisma/client';
import prisma from "@/server/shared/database/Prisma";

export class TripResearchRepository extends BaseRepository<TripResearch, Prisma.TripResearchUncheckedCreateInput, Prisma.TripResearchUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.tripResearch);
  }

  async findByTripId(tripId: string) {
    return this.prisma.tripResearch.findMany({
      where: { tripId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findByIdAndTrip(id: string, tripId: string) {
    return this.prisma.tripResearch.findFirst({
      where: { id, tripId },
    });
  }
}
