import { BaseRepository } from './base.repository';
import { TripAgenda, Prisma } from '@prisma/client';
import prisma from '../lib/prisma';

export class TripAgendaRepository extends BaseRepository<TripAgenda, Prisma.TripAgendaUncheckedCreateInput, Prisma.TripAgendaUncheckedUpdateInput> {
  constructor() {
    super(prisma, prisma.tripAgenda);
  }

  async findByTripId(tripId: string) {
    return this.prisma.tripAgenda.findMany({
      where: { tripId },
      orderBy: { agendaDate: 'asc' },
    });
  }

  async findByIdAndTrip(id: string, tripId: string) {
    return this.prisma.tripAgenda.findFirst({
      where: { id, tripId },
    });
  }
}
