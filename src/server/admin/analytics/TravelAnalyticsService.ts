import prisma from "@/server/shared/database/Prisma";

export class TravelAnalyticsService {
  async getTravel(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [totalTrips, tripsByStatus, totalChecklists, completedChecklists, totalResearch] = await Promise.all([
      prisma.trip.count(where),
      prisma.trip.groupBy({ by: ['status'], where, _count: { id: true } }),
      prisma.tripChecklist.count(),
      prisma.tripChecklist.count({ where: { isCompleted: true } }),
      prisma.tripResearch.count(),
    ]);

    const tripsPlanned = tripsByStatus.find(s => s.status === 'PLANNING' || s.status === 'SAVING')?._count.id || 0;
    const tripsCompleted = tripsByStatus.find(s => s.status === 'COMPLETED')?._count.id || 0;
    const checklistCompletionRate = totalChecklists > 0 ? parseFloat(((completedChecklists / totalChecklists) * 100).toFixed(1)) : 0;

    return {
      totalTrips, tripsPlanned, tripsCompleted, totalChecklists, completedChecklists,
      checklistCompletionRate, totalResearch,
      travelEngagement: totalTrips,
      tripsByStatus: tripsByStatus.map(s => ({ status: s.status, count: s._count.id })),
    };
  }
}
