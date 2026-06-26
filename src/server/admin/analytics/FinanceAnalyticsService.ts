import prisma from "@/server/shared/database/Prisma";

export class FinanceAnalyticsService {
  async getFinance(startDate?: Date, endDate?: Date) {
    const where: any = {};
    if (startDate || endDate) {
      where.createdAt = {};
      if (startDate) where.createdAt.gte = startDate;
      if (endDate) where.createdAt.lte = endDate;
    }

    const [totalAccounts, totalTransactions, incomeAgg, expenseAgg, debts, holdings] = await Promise.all([
      prisma.account.count(),
      prisma.transaction.count(where),
      prisma.transaction.aggregate({ where: { ...where, type: 'INCOME' }, _sum: { amount: true } }),
      prisma.transaction.aggregate({ where: { ...where, type: 'EXPENSE' }, _sum: { amount: true } }),
      prisma.debt.aggregate({ _sum: { remainingAmount: true } }),
      prisma.holding.aggregate({ _sum: { quantity: true, currentPrice: true } }),
    ]);

    const totalIncome = incomeAgg._sum.amount || 0;
    const totalExpense = expenseAgg._sum.amount || 0;
    const totalDebt = debts._sum.remainingAmount || 0;
    const totalHoldings = (holdings._sum.quantity || 0) * (holdings._sum.currentPrice || 0);
    const avgSavingGrowth = totalIncome > 0 ? parseFloat((((totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)) : 0;
    const avgExpenseGrowth = totalIncome > 0 ? parseFloat(((totalExpense / totalIncome) * 100).toFixed(1)) : 0;
    const budgetAchievement = totalIncome > 0 ? parseFloat(((Math.max(0, totalIncome - totalExpense) / totalIncome) * 100).toFixed(1)) : 0;

    return {
      totalAccounts,
      totalTransactions,
      totalIncome, totalExpense, totalDebt, totalHoldings,
      avgSavingGrowth, avgExpenseGrowth, budgetAchievement,
      period: { start: startDate, end: endDate },
    };
  }

  async getSavingsTrend(days = 30) {
    const trend = [];
    for (let i = days - 1; i >= 0; i--) {
      const date = new Date(Date.now() - i * 86400000);
      const dayStart = new Date(date); dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(date); dayEnd.setHours(23, 59, 59, 999);
      
      const [income, expense] = await Promise.all([
        prisma.transaction.aggregate({ where: { createdAt: { gte: dayStart, lte: dayEnd }, type: 'INCOME' }, _sum: { amount: true } }),
        prisma.transaction.aggregate({ where: { createdAt: { gte: dayStart, lte: dayEnd }, type: 'EXPENSE' }, _sum: { amount: true } }),
      ]);
      trend.push({
        date: dayStart.toISOString().split('T')[0],
        income: income._sum.amount || 0,
        expense: expense._sum.amount || 0,
        savings: (income._sum.amount || 0) - (expense._sum.amount || 0),
      });
    }
    return trend;
  }
}
