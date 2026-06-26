import prisma from "@/server/shared/database/Prisma";

export class FinanceSummaryService {
  async getSummary(userId: string) {
    const accounts = await prisma.account.findMany({
      where: { userId, isArchived: false },
    });

    const [incomeResult, expenseResult] = await Promise.all([
      prisma.transaction.aggregate({
        where: { userId, type: 'INCOME' },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: { userId, type: 'EXPENSE' },
        _sum: { amount: true },
      }),
    ]);

    const holdings = await prisma.holding.findMany({ where: { userId } });
    const debts = await prisma.debt.findMany({ where: { userId } });

    const totalBalance = accounts.reduce((sum, a) => sum + a.balance, 0);
    const totalIncome = incomeResult._sum.amount || 0;
    const totalExpense = expenseResult._sum.amount || 0;
    const totalHoldings = holdings.reduce((sum, h) => sum + h.quantity * h.currentPrice, 0);
    const totalDebt = debts.filter(d => d.type === 'DEBT').reduce((sum, d) => sum + d.remainingAmount, 0);
    const totalReceivable = debts.filter(d => d.type === 'RECEIVABLE').reduce((sum, d) => sum + d.remainingAmount, 0);

    return {
      totalBalance,
      totalIncome,
      totalExpense,
      netWorth: totalBalance + totalHoldings + totalReceivable - totalDebt,
      totalHoldings,
      totalDebt,
      totalReceivable,
    };
  }

  async getDashboard(userId: string) {
    const now = new Date();
    const firstOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const firstOfNextMonth = new Date(now.getFullYear(), now.getMonth() + 1, 1);

    const accounts = await prisma.account.findMany({
      where: { userId, isArchived: false },
    });

    const [monthlyIncome, monthlyExpense] = await Promise.all([
      prisma.transaction.aggregate({
        where: {
          userId,
          type: 'INCOME',
          transactionDate: { gte: firstOfMonth, lt: firstOfNextMonth },
        },
        _sum: { amount: true },
      }),
      prisma.transaction.aggregate({
        where: {
          userId,
          type: 'EXPENSE',
          transactionDate: { gte: firstOfMonth, lt: firstOfNextMonth },
        },
        _sum: { amount: true },
      }),
    ]);

    const topCategories = await prisma.transaction.groupBy({
      by: ['category'],
      where: {
        userId,
        type: 'EXPENSE',
        transactionDate: { gte: firstOfMonth, lt: firstOfNextMonth },
      },
      _sum: { amount: true },
      orderBy: { _sum: { amount: 'desc' } },
      take: 5,
    });

    const recentTransactions = await prisma.transaction.findMany({
      where: { userId },
      orderBy: { transactionDate: 'desc' },
      take: 5,
      include: { account: { select: { name: true, color: true, icon: true } } },
    });

    return {
      monthlyIncome: monthlyIncome._sum.amount || 0,
      monthlyExpense: monthlyExpense._sum.amount || 0,
      monthlySavings: (monthlyIncome._sum.amount || 0) - (monthlyExpense._sum.amount || 0),
      topCategories: topCategories.map(c => ({
        category: c.category,
        total: c._sum.amount || 0,
      })),
      recentTransactions,
      accountDistribution: accounts.map(a => ({
        id: a.id,
        name: a.name,
        balance: a.balance,
        currency: a.currency,
        color: a.color,
        icon: a.icon,
        type: a.type,
      })),
    };
  }
}
