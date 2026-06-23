import { BaseRepository } from './base.repository';
import { TripReview, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class TripReviewRepository extends BaseRepository<TripReview, Prisma.TripReviewUncheckedCreateInput, Prisma.TripReviewUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.tripReview);
  }

  async findByTripId(tripId: string) {
    return this.prisma.tripReview.findUnique({ where: { tripId } });
  }

  async findByIdAndTrip(id: string, tripId: string) {
    return this.prisma.tripReview.findFirst({
      where: { id, tripId },
    });
  }

  async upsertByTripId(tripId: string, data: any) {
    const existing = await this.findByTripId(tripId);
    if (existing) {
      return this.prisma.tripReview.update({ where: { tripId }, data });
    }
    return this.prisma.tripReview.create({ data: { tripId, ...data } });
  }
}
