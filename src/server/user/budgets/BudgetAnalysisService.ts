import prisma from "@/server/shared/database/Prisma";

export class BudgetAnalysisService {
  async analyzeTrip(tripId: string, userId: string) {
    const trip = await prisma.trip.findFirst({ where: { id: tripId, userId } });
    if (!trip) return null;

    const budget = trip.budget;
    const saved = trip.savedAmount;
    const spent = trip.actualExpense;

    const usagePercent = budget > 0 ? Math.min(100, Math.round((spent / budget) * 100)) : 0;
    const remainingBudget = budget - spent;
    const isOverBudget = spent > budget;
    const savingsProgress = budget > 0 ? Math.min(100, Math.round((saved / budget) * 100)) : 0;
    const remainingToSave = Math.max(0, budget - saved);

    return {
      budget,
      saved,
      spent,
      usagePercent,
      remainingBudget,
      isOverBudget,
      savingsProgress,
      remainingToSave,
      status: isOverBudget ? 'EXCEEDED' : (usagePercent > 80 ? 'WARNING' : 'SAFE'),
    };
  }
}
