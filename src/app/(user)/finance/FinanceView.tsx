"use client"

import { motion } from "framer-motion"
import { useFinance } from "./hooks/useFinance"
import FinanceHero from "./components/FinanceHero"
import FinanceOverviewCards from "./components/FinanceOverviewCards"
import FinanceIncomeExpense from "./components/FinanceIncomeExpense"
import FinancePortfolioSummary from "./components/FinancePortfolioSummary"
import FinanceGoals from "./components/FinanceGoals"
import FinanceRecentTransactions from "./components/FinanceRecentTransactions"
import FinanceAccountsList from "./components/FinanceAccountsList"

const containerVariants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: { staggerChildren: 0.06 },
  },
}

export default function FinanceView() {
  const {
    netWorth,
    cashFisik,
    saldoDigital,
    tabungan,
    investasi,
    monthlyIncome,
    monthlyExpense,
    incomeChange,
    expenseChange,
    sortedGoals,
    recentTransactions,
    accountMap,
    totalInvestmentValue,
    totalInvestmentPL,
    holdings,
    formatCompactCurrency,
    accounts,
  } = useFinance()

  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      animate="show"
      className="space-y-8"
    >
      {/* HEADER */}
      <motion.div
        variants={{ hidden: { y: 20, opacity: 0 }, show: { y: 0, opacity: 1, transition: { type: "spring" as const, stiffness: 100 } } }}
        className="flex flex-col md:flex-row md:items-center justify-between gap-4"
      >
        <div>
          <h2 className="text-3xl font-black tracking-tight text-zinc-900 dark:text-white">
            Finance Dashboard
          </h2>
          <p className="text-zinc-500 dark:text-zinc-400 mt-1 text-sm">
            Ringkasan keuangan pribadimu bulan Juni 2026
          </p>
        </div>
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-400 dark:text-zinc-500 bg-zinc-100 dark:bg-zinc-900 px-3 py-1.5 rounded-lg border border-zinc-200/50 dark:border-zinc-800/80 w-fit">
          <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span>Live Update</span>
        </div>
      </motion.div>

      <FinanceHero netWorth={netWorth} monthlyIncome={monthlyIncome} formatCompact={formatCompactCurrency} />

      <FinanceOverviewCards
        cashFisik={cashFisik}
        saldoDigital={saldoDigital}
        tabungan={tabungan}
        investasi={investasi}
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <FinanceIncomeExpense
            monthlyIncome={monthlyIncome}
            monthlyExpense={monthlyExpense}
            incomeChange={incomeChange}
            expenseChange={expenseChange}
          />
          {holdings.length > 0 && (
            <FinancePortfolioSummary totalValue={totalInvestmentValue} totalPL={totalInvestmentPL} />
          )}
        </div>
        <div className="space-y-6">
          <FinanceGoals goals={sortedGoals} />
          <FinanceRecentTransactions transactions={recentTransactions} accountMap={accountMap} />
        </div>
      </div>

      <FinanceAccountsList accounts={accounts} />
    </motion.div>
  )
}
