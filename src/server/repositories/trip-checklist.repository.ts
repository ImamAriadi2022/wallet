import { BaseRepository } from './base.repository';
import { TripChecklist, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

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
