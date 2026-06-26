import prisma from "@/server/shared/database/Prisma";

export class TravelSummaryService {
  async getSummary(userId: string) {
    const trips = await prisma.trip.findMany({ where: { userId } });

    const totalTrips = trips.length;
    const activeTrips = trips.filter(t => t.status === 'ACTIVE').length;
    const completedTrips = trips.filter(t => t.status === 'COMPLETED').length;
    const totalBudget = trips.reduce((sum, t) => sum + t.budget, 0);
    const totalSaved = trips.reduce((sum, t) => sum + t.savedAmount, 0);
    const totalSpent = trips.reduce((sum, t) => sum + t.actualExpense, 0);

    const upcomingTrips = trips.filter(t => t.startDate && new Date(t.startDate) > new Date())
      .sort((a, b) => new Date(a.startDate!).getTime() - new Date(b.startDate!).getTime())
      .slice(0, 5);

    return {
      totalTrips,
      activeTrips,
      completedTrips,
      totalBudget,
      totalSaved,
      totalSpent,
      upcomingTrips,
    };
  }
}
